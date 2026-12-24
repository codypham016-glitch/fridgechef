-- Private photo buckets. Files live under a folder named after the owner's id:
--   ingredient-photos/<user id>/<file>
-- Size and type limits are enforced by Storage, not only by the app.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('ingredient-photos', 'ingredient-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('recipe-photos', 'recipe-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Users manage files in their own folder" on storage.objects
  for all to authenticated
  using (
    bucket_id in ('avatars', 'ingredient-photos', 'recipe-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('avatars', 'ingredient-photos', 'recipe-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
