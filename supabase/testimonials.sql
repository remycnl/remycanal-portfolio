create extension if not exists pgcrypto;

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 50),
  role text constraint testimonials_role_length_check check (role is null or char_length(role) <= 80),
  message text check (char_length(message) <= 500),
  drawing jsonb,
  avatar_url text,
  source_locale text constraint testimonials_source_locale_check check (source_locale in ('fr', 'en')),
  translations jsonb not null default '{}'::jsonb,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  constraint testimonials_content_present
    check (nullif(trim(message), '') is not null or drawing is not null)
);

alter table public.testimonials add column if not exists role text;
alter table public.testimonials add column if not exists source_locale text;
alter table public.testimonials add column if not exists translations jsonb not null default '{}'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.testimonials'::regclass
      and conname = 'testimonials_role_length_check'
  ) then
    alter table public.testimonials
      add constraint testimonials_role_length_check
      check (role is null or char_length(role) <= 80);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.testimonials'::regclass
      and conname = 'testimonials_source_locale_check'
  ) then
    alter table public.testimonials
      add constraint testimonials_source_locale_check
      check (source_locale in ('fr', 'en'));
  end if;
end
$$;

alter table public.testimonials enable row level security;
revoke all on table public.testimonials from anon, authenticated;
grant select on table public.testimonials to anon, authenticated;

do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'testimonials'
  loop
    execute format('drop policy %I on public.testimonials', existing_policy.policyname);
  end loop;
end
$$;

create policy "Public can read approved testimonials"
  on public.testimonials
  for select
  to anon, authenticated
  using (approved = true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Intentionally no public insert/update/delete policies. Server routes use the
-- service-role key; never expose it to the browser.