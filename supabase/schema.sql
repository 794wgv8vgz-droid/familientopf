-- Familientopf: gemeinsame Daten ohne Benutzerkonten.
-- Zugriff nur mit dem geheimen Familienschlüssel aus dem Familienlink. Die Tabellen selbst sind für die Web-App gesperrt.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists familientopf;
revoke all on schema familientopf from public, anon, authenticated;

create table if not exists familientopf.family (
  id bigint generated always as identity primary key,
  key_hash bytea not null unique,           -- nur der Hash, nie der Schlüssel
  kurz_hash bytea unique,                   -- zweiter, kurzer Familienlink aus vier Wörtern
  rev bigint not null default 0
);
create table if not exists familientopf.doc (
  family bigint not null references familientopf.family on delete cascade,
  col text not null check (col in ('people','plans','checks','extras','app')),
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,60}$'),
  data jsonb,                               -- null = gelöscht
  rev bigint not null,
  primary key (family, col, id)
);
create index if not exists doc_rev on familientopf.doc (family, rev);
alter table familientopf.family enable row level security;
alter table familientopf.doc enable row level security;

-- Neue Familie anlegen. Nur im SQL-Editor nutzbar, zeigt den Schlüssel genau einmal.
create or replace function familientopf.neue_familie() returns text
language plpgsql set search_path = '' as $$
declare k text := encode(extensions.gen_random_bytes(20), 'hex');
begin
  insert into familientopf.family(key_hash) values (extensions.digest(k, 'sha256'));
  return k;
end $$;
revoke all on function familientopf.neue_familie() from public, anon, authenticated;

-- Alles, was sich seit p_since geändert hat. Falscher Schlüssel: null.
create or replace function public.ft_get(p_key text, p_since bigint default 0) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('rev', f.rev, 'docs', coalesce((
    select jsonb_agg(jsonb_build_array(d.col, d.id, d.data) order by d.rev)
    from familientopf.doc d where d.family = f.id and d.rev > p_since), '[]'::jsonb))
  from familientopf.family f where extensions.digest(p_key, 'sha256') in (f.key_hash, f.kurz_hash)
$$;

-- Einen Eintrag speichern oder (p_data null) löschen.
create or replace function public.ft_set(p_key text, p_col text, p_id text, p_data jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare f bigint; r bigint;
begin
  update familientopf.family set rev = rev + 1
    where extensions.digest(p_key, 'sha256') in (key_hash, kurz_hash) returning id, rev into f, r;
  if f is null then raise exception 'Familie unbekannt' using errcode = '28000'; end if;
  if jsonb_typeof(p_data) = 'null' then p_data := null; end if;
  if p_data is not null and jsonb_typeof(p_data) <> 'object' then raise exception 'Ungültiger Eintrag' using errcode = '22023'; end if;
  if length(p_data::text) > 100000 then raise exception 'Eintrag zu gross' using errcode = '22023'; end if;
  insert into familientopf.doc(family, col, id, data, rev) values (f, p_col, p_id, p_data, r)
    on conflict (family, col, id) do update set data = excluded.data, rev = excluded.rev;
  if (select count(*) from familientopf.doc where family = f) > 20000 then raise exception 'Zu viele Einträge' using errcode = '22023'; end if;
  return r;
end $$;

revoke all on function public.ft_get(text, bigint), public.ft_set(text, text, text, jsonb) from public;
grant execute on function public.ft_get(text, bigint), public.ft_set(text, text, text, jsonb) to anon, authenticated;
