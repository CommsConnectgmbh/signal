-- Drossel fuer die oeffentlichen Website-Formulare der Comms Connect GmbH
-- (smart-signals.de, case-connect.de, comms-connect.de).
--
-- Hintergrund (Sicherheitswelle 6, 30.11.2026): Die Formulare schickten Mails
-- an frei waehlbare Adressen, das einzige Limit lag im Speicher einer
-- Serverless-Instanz und war damit wirkungslos. Diese Migration legt einen
-- dauerhaften Zaehler an, den die drei Seiten vor jeder Verarbeitung abfragen.
--
-- Zugriff: nur ueber die Funktion web_form.hit(). Aufrufen duerfen sie die
-- eigene Login-Rolle web_form_limiter (Passwort wird ausserhalb des Repos per
-- SCRAM-Verifier gesetzt, die Rolle hat sonst keinerlei Rechte) und
-- service_role. anon/authenticated/PUBLIC haben weder Schema- noch
-- Funktionsrechte; das Schema ist nicht in der PostgREST-API freigegeben.
--
-- Gespeichert werden keine Klartexte: IP und E-Mail kommen nur als
-- HMAC-SHA-256 mit einem zufaelligen, nur in der Datenbank liegenden Pfeffer
-- in die Tabelle. Eintraege aelter als zwei Tage loescht jeder Aufruf.
--
-- Grenzen:
--   global: 100 pro Stunde je Formular (scope), Deckel gegen verteilte Angriffe
--   IP:      20 pro Stunde, ueber alle Formulare zusammen
--   E-Mail:   3 pro Stunde und 10 pro Tag, ueber alle Formulare zusammen
--             (Plus-Adressen und Gross-/Kleinschreibung zaehlen zur Grundadresse)
-- Gezaehlt wird nur ein zugelassener Aufruf; abgewiesene Versuche verlaengern
-- keine Sperre.

create schema web_form;
revoke all on schema web_form from public;

create table web_form.config (
  id boolean primary key default true check (id),
  pepper bytea not null check (length(pepper) = 32)
);
insert into web_form.config (pepper) values (extensions.gen_random_bytes(32));

create table web_form.hits (
  id bigint generated always as identity primary key,
  scope text not null check (scope ~ '^[a-z0-9_-]{1,40}$'),
  kind text not null check (kind in ('global', 'ip', 'email')),
  key_hash text not null check (key_hash ~ '^([0-9a-f]{64}|\*)$'),
  hit_at timestamptz not null default now()
);
create index web_form_hits_lookup on web_form.hits (kind, key_hash, hit_at);
create index web_form_hits_alter on web_form.hits (hit_at);

alter table web_form.config enable row level security;
alter table web_form.hits enable row level security;
revoke all on table web_form.config, web_form.hits from public, anon, authenticated, service_role;
revoke all on sequence web_form.hits_id_seq from public, anon, authenticated, service_role;

create role web_form_limiter
  login noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls
  connection limit 20;
comment on role web_form_limiter is
  'Website-Formulare (smart-signals.de, case-connect.de, comms-connect.de): darf nur web_form.hit() ausfuehren.';
alter role web_form_limiter set statement_timeout = '5s';
alter role web_form_limiter set lock_timeout = '3s';
alter role web_form_limiter set idle_in_transaction_session_timeout = '10s';

create function web_form.hit(p_scope text, p_ip text, p_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pepper bytea;
  v_ip text;
  v_norm text;
  v_mail text;
begin
  if p_scope is null or p_scope !~ '^[a-z0-9_-]{1,40}$' then
    raise exception 'web_form.hit: ungueltiger scope';
  end if;
  if length(coalesce(p_ip, '')) > 200 or length(coalesce(p_email, '')) > 320 then
    raise exception 'web_form.hit: Eingabe zu lang';
  end if;

  select c.pepper into strict v_pepper from web_form.config c;
  v_ip := encode(extensions.hmac(convert_to('ip:' || coalesce(p_ip, ''), 'UTF8'), v_pepper, 'sha256'), 'hex');
  v_norm := regexp_replace(lower(btrim(coalesce(p_email, ''))), '\+[^@]*@', '@');
  v_mail := encode(extensions.hmac(convert_to('mail:' || v_norm, 'UTF8'), v_pepper, 'sha256'), 'hex');

  -- Ein Aufruf nach dem anderen (alle Formulare): Zaehlen und Eintragen ohne Wettlauf.
  perform pg_advisory_xact_lock(hashtext('web_form.hit'));

  delete from web_form.hits h where h.hit_at < now() - interval '2 days';

  if (select count(*) from web_form.hits h
       where h.scope = p_scope and h.kind = 'global' and h.hit_at > now() - interval '1 hour') >= 100 then
    return 'global';
  end if;
  if (select count(*) from web_form.hits h
       where h.kind = 'ip' and h.key_hash = v_ip
         and h.hit_at > now() - interval '1 hour') >= 20 then
    return 'ip';
  end if;
  if v_norm <> '' then
    if (select count(*) from web_form.hits h
         where h.kind = 'email' and h.key_hash = v_mail
           and h.hit_at > now() - interval '1 hour') >= 3 then
      return 'email_hour';
    end if;
    if (select count(*) from web_form.hits h
         where h.kind = 'email' and h.key_hash = v_mail
           and h.hit_at > now() - interval '1 day') >= 10 then
      return 'email_day';
    end if;
  end if;

  insert into web_form.hits (scope, kind, key_hash) values (p_scope, 'global', '*'), (p_scope, 'ip', v_ip);
  if v_norm <> '' then
    insert into web_form.hits (scope, kind, key_hash) values (p_scope, 'email', v_mail);
  end if;
  return 'ok';
end;
$$;

revoke all on function web_form.hit(text, text, text) from public, anon, authenticated;
grant usage on schema web_form to web_form_limiter, service_role;
grant execute on function web_form.hit(text, text, text) to web_form_limiter, service_role;
