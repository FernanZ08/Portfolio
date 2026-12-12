create table if not exists public.categories (
  id text primary key,
  name text not null unique,
  position integer not null,
  is_system boolean not null default false
);

insert into public.categories (id, name, position, is_system)
values
  ('num', 'Serie numerata', 0, true),
  ('study', 'Studio', 1, true)
on conflict (id) do nothing;

create table if not exists public.site_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'viewer' check (role in ('admin', 'editor', 'viewer'))
);

alter table public.site_users enable row level security;
grant select on public.site_users to authenticated;

create or replace function public.has_site_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.site_users
    where id = (select auth.uid())
      and role = any (allowed_roles)
  );
$$;

revoke all on function public.has_site_role(text[]) from public, anon;
grant execute on function public.has_site_role(text[]) to authenticated;

drop policy if exists "Users can view own profile or admins can view all" on public.site_users;
create policy "Users can view own profile or admins can view all"
  on public.site_users for select
  to authenticated
  using (id = (select auth.uid()) or public.has_site_role(array['admin']::text[]));

create or replace function public.create_site_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.site_users (id, email, role)
  values (new.id, coalesce(new.email, ''), 'viewer')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists create_site_user_profile on auth.users;
create trigger create_site_user_profile
  after insert or update of email on auth.users
  for each row execute function public.create_site_user_profile();

insert into public.site_users (id, email, role)
select id, coalesce(email, ''), case when row_number() over (order by created_at, id) = 1 then 'admin' else 'viewer' end
from auth.users
on conflict (id) do nothing;

create or replace function public.set_site_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.has_site_role(array['admin']::text[]) then
    raise exception 'Solo un amministratore può modificare i ruoli.';
  end if;
  perform pg_advisory_xact_lock(0, hashtext('site_admin_roles'));
  if not public.has_site_role(array['admin']::text[]) then
    raise exception 'Solo un amministratore può modificare i ruoli.';
  end if;
  if new_role is null or new_role not in ('admin', 'editor', 'viewer') then
    raise exception 'Ruolo non valido.';
  end if;
  if target_user_id = (select auth.uid()) then
    raise exception 'Non puoi modificare il tuo ruolo.';
  end if;
  if new_role <> 'admin' and exists (
    select 1 from public.site_users where id = target_user_id and role = 'admin'
  ) and (select count(*) from public.site_users where role = 'admin') <= 1 then
    raise exception 'Deve rimanere almeno un amministratore.';
  end if;
  update public.site_users set role = new_role where id = target_user_id;
  if not found then
    raise exception 'Utente non trovato.';
  end if;
end;
$$;

revoke all on function public.set_site_user_role(uuid, text) from public, anon;
grant execute on function public.set_site_user_role(uuid, text) to authenticated;

create table if not exists public.site_settings (
  id text primary key check (id = 'site'),
  settings jsonb not null default '{}'::jsonb
);

alter table public.site_settings enable row level security;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

drop policy if exists "Anyone can view site settings" on public.site_settings;
create policy "Anyone can view site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Editors can add site settings" on public.site_settings;
create policy "Editors can add site settings"
  on public.site_settings for insert
  to authenticated
  with check (public.has_site_role(array['admin', 'editor']::text[]));

drop policy if exists "Editors can update site settings" on public.site_settings;
create policy "Editors can update site settings"
  on public.site_settings for update
  to authenticated
  using (public.has_site_role(array['admin', 'editor']::text[]))
  with check (public.has_site_role(array['admin', 'editor']::text[]));

create table if not exists public.works (
  id text primary key,
  position integer not null,
  src text not null,
  title text not null,
  tag text not null,
  description text not null default '',
  category text not null default 'num' references public.categories(id)
);

alter table public.works
  add column if not exists description text not null default '';

alter table public.works
  add column if not exists category text not null default 'num';

update public.works
set category = 'study'
where tag = 'Study' and category = 'num';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'works_category_fkey'
      and conrelid = 'public.works'::regclass
  ) then
    alter table public.works
      add constraint works_category_fkey
      foreign key (category) references public.categories(id);
  end if;
end;
$$;

alter table public.categories enable row level security;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

drop policy if exists "Anyone can view categories" on public.categories;
create policy "Anyone can view categories"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can add categories" on public.categories;
create policy "Authenticated users can add categories"
  on public.categories for insert
  to authenticated
  with check (public.has_site_role(array['admin', 'editor']::text[]));

drop policy if exists "Authenticated users can update categories" on public.categories;
create policy "Authenticated users can update categories"
  on public.categories for update
  to authenticated
  using (public.has_site_role(array['admin', 'editor']::text[]))
  with check (public.has_site_role(array['admin', 'editor']::text[]));

drop policy if exists "Authenticated users can delete categories" on public.categories;
create policy "Authenticated users can delete categories"
  on public.categories for delete
  to authenticated
  using (public.has_site_role(array['admin', 'editor']::text[]));

alter table public.works enable row level security;

grant select on public.works to anon, authenticated;
grant insert, update, delete on public.works to authenticated;

drop policy if exists "Anyone can view works" on public.works;
create policy "Anyone can view works"
  on public.works for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can add works" on public.works;
create policy "Authenticated users can add works"
  on public.works for insert
  to authenticated
  with check (public.has_site_role(array['admin', 'editor']::text[]));

drop policy if exists "Authenticated users can update works" on public.works;
create policy "Authenticated users can update works"
  on public.works for update
  to authenticated
  using (public.has_site_role(array['admin', 'editor']::text[]))
  with check (public.has_site_role(array['admin', 'editor']::text[]));

drop policy if exists "Authenticated users can delete works" on public.works;
create policy "Authenticated users can delete works"
  on public.works for delete
  to authenticated
  using (public.has_site_role(array['admin', 'editor']::text[]));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view gallery images" on storage.objects;
create policy "Anyone can view gallery images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'gallery');

drop policy if exists "Authenticated users can upload gallery images" on storage.objects;
create policy "Authenticated users can upload gallery images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gallery' and public.has_site_role(array['admin', 'editor']::text[]));

drop policy if exists "Authenticated users can update gallery images" on storage.objects;
create policy "Authenticated users can update gallery images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gallery' and public.has_site_role(array['admin', 'editor']::text[]))
  with check (bucket_id = 'gallery' and public.has_site_role(array['admin', 'editor']::text[]));

drop policy if exists "Authenticated users can delete gallery images" on storage.objects;
create policy "Authenticated users can delete gallery images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gallery' and public.has_site_role(array['admin', 'editor']::text[]));
