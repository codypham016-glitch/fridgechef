import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

import { getSupabase } from './supabase/client';
import { siteUrl } from './supabase/env';

/** Where email links land. Must be listed in Supabase > Authentication > URL configuration. */
function emailRedirectUrl(): string {
  if (Platform.OS === 'web') return `${window.location.origin}/auth/callback`;
  return siteUrl ? `${siteUrl}/auth/callback` : Linking.createURL('/auth/callback');
}

export async function signUp(input: { fullName: string; email: string; password: string }) {
  const { error } = await getSupabase().auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { full_name: input.fullName }, emailRedirectTo: emailRedirectUrl() },
  });
  if (error) throw error;
}

export async function signIn(input: { email: string; password: string }) {
  const { error } = await getSupabase().auth.signInWithPassword(input);
  if (error) throw error;
}

export async function resendConfirmation(email: string) {
  const { error } = await getSupabase().auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: emailRedirectUrl() },
  });
  if (error) throw error;
}

export async function requestPasswordReset(email: string) {
  const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
    redirectTo: emailRedirectUrl(),
  });
  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { error } = await getSupabase().auth.updateUser({ password });
  if (error) throw error;
}

/** Ends the session on this device only. */
export async function signOut() {
  const { error } = await getSupabase().auth.signOut({ scope: 'local' });
  if (error) throw error;
}

export type EmailLink =
  | { kind: 'token'; tokenHash: string; type: 'email' | 'recovery' }
  | { kind: 'code'; code: string }
  | { kind: 'error'; code: string };

type LinkParams = Record<string, string | string[] | undefined>;

/** Reads an email link. Returns null when the address holds no recognizable link. */
export function parseEmailLink(params: LinkParams): EmailLink | null {
  const first = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const errorCode = first('error_code') ?? first('error');
  if (errorCode) return { kind: 'error', code: errorCode };

  const tokenHash = first('token_hash');
  const type = first('type');
  if (tokenHash && (type === 'email' || type === 'recovery')) {
    return { kind: 'token', tokenHash, type };
  }
  const code = first('code');
  return code ? { kind: 'code', code } : null;
}

/** Signs the user in from an email link and says where they should go next. */
export async function openEmailLink(
  link: Exclude<EmailLink, { kind: 'error' }>,
): Promise<'app' | 'reset-password'> {
  const { auth } = getSupabase();
  if (link.kind === 'token') {
    const { error } = await auth.verifyOtp({ token_hash: link.tokenHash, type: link.type });
    if (error) throw error;
    return link.type === 'recovery' ? 'reset-password' : 'app';
  }
  const { data, error } = await auth.exchangeCodeForSession(link.code);
  if (error) throw error;
  // Returned at runtime but missing from the library's types.
  const { redirectType } = data as { redirectType?: string | null };
  return redirectType === 'recovery' ? 'reset-password' : 'app';
}

/** Permanently deletes the signed-in user's account, photos and data. */
export async function deleteAccount() {
  const { error } = await getSupabase().functions.invoke('delete-account', { method: 'POST' });
  if (error) throw error;
  await signOut();
}
