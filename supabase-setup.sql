create table if not exists public.works (
  id text primary key,
  position integer not null,
  src text not null,
  title text not null,
  tag text not null,
  description text not null default ''
);

alter table public.works
  add column if not exists description text not null default '';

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
  10485760,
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
