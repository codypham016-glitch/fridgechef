import { createAdminClient, requireUser, type SupabaseClient } from '../_shared/auth.ts';
import { json, servePost } from '../_shared/http.ts';

const BUCKETS = ['avatars', 'ingredient-photos', 'recipe-photos'];
const PAGE_SIZE = 100;

async function deleteUserFiles(admin: SupabaseClient, bucket: string, userId: string) {
  while (true) {
    const { data, error } = await admin.storage.from(bucket).list(userId, { limit: PAGE_SIZE });
    if (error) throw error;
    if (data.length === 0) return;
    const paths = data.map((file) => `${userId}/${file.name}`);
    const { data: removed, error: removeError } = await admin.storage.from(bucket).remove(paths);
    if (removeError) throw removeError;
    // Without progress the loop would never end.
    if (removed.length === 0) throw new Error(`Could not remove files from ${bucket}`);
  }
}

// Permanently deletes the signed-in user. Files go first: if that step fails the
// account still exists and the user can retry. Database rows cascade from auth.users.
servePost('delete-account', async (request) => {
  const admin = createAdminClient();
  const user = await requireUser(request, admin);

  for (const bucket of BUCKETS) await deleteUserFiles(admin, bucket, user.id);

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) throw error;
  return json({ deleted: true });
});
