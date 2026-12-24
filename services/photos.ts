import * as Crypto from 'expo-crypto';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { getSupabase } from './supabase/client';

const BUCKET = 'ingredient-photos';
const MAX_EDGE = 1200;
const SIGNED_URL_SECONDS = 60 * 60;

/**
 * Shrinks a chosen photo and re-encodes it as JPEG. Re-encoding also drops hidden details
 * such as the location where the photo was taken.
 */
export async function preparePhoto(asset: {
  uri: string;
  width: number;
  height: number;
}): Promise<string> {
  const context = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > MAX_EDGE) {
    context.resize(asset.width >= asset.height ? { width: MAX_EDGE } : { height: MAX_EDGE });
  }
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  return saved.uri;
}

/** Uploads a prepared photo to the signed-in user's private folder and returns its path. */
export async function uploadPhoto(localUri: string): Promise<string> {
  const supabase = getSupabase();
  const { data: auth } = await supabase.auth.getSession();
  if (!auth.session) throw new Error('Sign in to upload photos');
  const path = `${auth.session.user.id}/${Crypto.randomUUID()}.jpg`;
  const bytes = await (await fetch(localUri)).arrayBuffer();
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: 'image/jpeg' });
  if (error) throw error;
  return path;
}

/**
 * Best effort. By the time this runs the user's change is saved, so a leftover file must not be
 * reported as a failure. Account deletion removes any that remain.
 */
export async function deletePhoto(path: string): Promise<void> {
  const { error } = await getSupabase().storage.from(BUCKET).remove([path]);
  if (error) console.warn('Could not delete a replaced photo', error.message);
}

/** A temporary link: photos are private, so there is no permanent address. */
export async function fetchPhotoUrl(path: string): Promise<string> {
  const { data, error } = await getSupabase()
    .storage.from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}

/** How long a link can be reused: comfortably less than its lifetime. */
export const PHOTO_URL_FRESH_MS = (SIGNED_URL_SECONDS - 10 * 60) * 1000;
