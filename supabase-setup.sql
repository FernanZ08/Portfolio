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
  with check (true);

drop policy if exists "Authenticated users can update categories" on public.categories;
create policy "Authenticated users can update categories"
  on public.categories for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete categories" on public.categories;
create policy "Authenticated users can delete categories"
  on public.categories for delete
  to authenticated
  using (true);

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
  with check (true);

drop policy if exists "Authenticated users can update works" on public.works;
create policy "Authenticated users can update works"
  on public.works for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete works" on public.works;
create policy "Authenticated users can delete works"
  on public.works for delete
  to authenticated
  using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  104857600,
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
  with check (bucket_id = 'gallery');

drop policy if exists "Authenticated users can update gallery images" on storage.objects;
create policy "Authenticated users can update gallery images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gallery')
  with check (bucket_id = 'gallery');

drop policy if exists "Authenticated users can delete gallery images" on storage.objects;
create policy "Authenticated users can delete gallery images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gallery');
