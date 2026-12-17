-- Run this entire file in Supabase Dashboard → SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  bio text default '',
  avatar_url text,
  banner_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text default '',
  genre text,
  tags text[] default '{}',
  audio_url text not null,
  artwork_url text,
  duration numeric,
  plays bigint not null default 0,
  likes bigint not null default 0,
  visibility text not null default 'public' check (visibility in ('public','private')),
  created_at timestamptz not null default now()
);

create index if not exists tracks_public_created_idx on public.tracks (visibility, created_at desc);
create index if not exists tracks_user_created_idx on public.tracks (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.tracks enable row level security;

drop policy if exists "Profiles are visible to everyone" on public.profiles;
create policy "Profiles are visible to everyone" on public.profiles for select using (true);
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Public tracks are visible and owners can see private tracks" on public.tracks;
create policy "Public tracks are visible and owners can see private tracks" on public.tracks for select using (visibility = 'public' or auth.uid() = user_id);
drop policy if exists "Users can upload their own tracks" on public.tracks;
create policy "Users can upload their own tracks" on public.tracks for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update their own tracks" on public.tracks;
create policy "Users can update their own tracks" on public.tracks for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own tracks" on public.tracks;
create policy "Users can delete their own tracks" on public.tracks for delete using (auth.uid() = user_id);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
begin
  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(coalesce(new.email, 'artist'), '@', 1)), '[^a-zA-Z0-9_]', '', 'g'));
  base_username := left(coalesce(nullif(base_username, ''), 'artist'), 24);
  begin
    insert into public.profiles (id, username, display_name)
    values (new.id, base_username, coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), base_username));
  exception when unique_violation then
    base_username := left(base_username, 18) || '_' || substr(new.id::text, 1, 5);
    insert into public.profiles (id, username, display_name)
    values (new.id, base_username, coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), base_username));
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create or replace function public.increment_track_play(track_id_input uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.tracks set plays = plays + 1 where id = track_id_input and visibility = 'public';
$$;
revoke all on function public.increment_track_play(uuid) from public;
grant execute on function public.increment_track_play(uuid) to anon, authenticated;

-- Create these 3 PUBLIC buckets in Storage (Dashboard → Storage) with the exact names:
-- audio, artwork, profile-media
-- Then run the storage policies below.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('audio', 'audio', true, 104857600, array['audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/aac','audio/ogg','audio/flac','audio/webm']),
  ('artwork', 'artwork', true, 10485760, array['image/png','image/jpeg','image/webp']),
  ('profile-media', 'profile-media', true, 10485760, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Anyone can listen to/view public media.
drop policy if exists "Public can read Soundwav media" on storage.objects;
create policy "Public can read Soundwav media" on storage.objects for select using (bucket_id in ('audio','artwork','profile-media'));

-- Signed-in users can only add, change, or remove files inside their own UUID folder.
drop policy if exists "Users upload into their own Soundwav folder" on storage.objects;
create policy "Users upload into their own Soundwav folder" on storage.objects for insert to authenticated with check (bucket_id in ('audio','artwork','profile-media') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users update their own Soundwav files" on storage.objects;
create policy "Users update their own Soundwav files" on storage.objects for update to authenticated using (bucket_id in ('audio','artwork','profile-media') and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id in ('audio','artwork','profile-media') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete their own Soundwav files" on storage.objects;
create policy "Users delete their own Soundwav files" on storage.objects for delete to authenticated using (bucket_id in ('audio','artwork','profile-media') and (storage.foldername(name))[1] = auth.uid()::text);
