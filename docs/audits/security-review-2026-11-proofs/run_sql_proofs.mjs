// Applies every backend migration, in file order, to an in-memory Postgres (PGlite)
// behind a small stand-in for the Supabase pieces (roles, auth schema, extensions
// schema), then runs the proof SQL files given on the command line.
// Nothing here talks to the hosted project.
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const MIGRATIONS = 'C:/Users/om/OneDrive/Desktop/French 2.0/backend/supabase/migrations';
const db = new PGlite({ extensions: { pgcrypto, uuid_ossp } });

const PRELUDE = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role supabase_auth_admin nologin;
create schema extensions;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists "uuid-ossp" with schema extensions;
create schema auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_app_meta_data jsonb default '{}'::jsonb,
  raw_user_meta_data jsonb default '{}'::jsonb,
  email_confirmed_at timestamptz,
  created_at timestamptz default now()
);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.role() returns text language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), 'anon') $$;
grant usage on schema auth, extensions, public to anon, authenticated, service_role;
grant execute on all functions in schema auth, extensions to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
`;

const AFTER = `
-- In production but in no migration: a profile row is created with the login.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer as $fn$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $fn$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
`;

await db.exec(PRELUDE);
const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
const failed = [];
for (const f of files) {
  const sql = readFileSync(join(MIGRATIONS, f), 'utf8');
  try {
    await db.exec(sql);
  } catch (err) {
    failed.push([f, String(err.message).slice(0, 220)]);
  }
}
console.log(`migrations applied: ${files.length - failed.length}/${files.length}`);
for (const [f, m] of failed) console.log(`  FAILED ${f}: ${m}`);
try { await db.exec(AFTER); } catch (err) { console.log('AFTER failed:', err.message); }

for (const file of process.argv.slice(2)) {
  console.log(`\n== ${file}`);
  // Chunks are separated by a line starting with "-- @@"; each runs on its own so a
  // failed expectation is printed and the next chunk still runs.
  const chunks = readFileSync(file, 'utf8').split(/^-- @@.*$/m);
  for (const chunk of chunks) {
    if (!chunk.trim()) continue;
    try {
      const results = await db.exec('reset role;\n' + chunk);
      for (const r of results) for (const row of r.rows ?? []) console.log('  ' + JSON.stringify(row));
    } catch (err) {
      console.log('  FAILED: ' + err.message);
      process.exitCode = 1;
    }
  }
}
