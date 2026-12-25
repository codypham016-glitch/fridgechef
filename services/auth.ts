import { AuthApiError } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

import { getSupabase } from './supabase/client';
import { siteUrl, supabaseEnv } from './supabase/env';

/** Where email links land. Must be listed in Supabase > Authentication > URL configuration. */
function emailRedirectUrl(): string {
  if (Platform.OS === 'web') return `${window.location.origin}/auth/callback`;
  return siteUrl ? `${siteUrl}/auth/callback` : Linking.createURL('/auth/callback');
}

export async function signUp(input: { fullName: string; email: string; password: string }) {
  const { data, error } = await getSupabase().auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { full_name: input.fullName }, emailRedirectTo: emailRedirectUrl() },
  });
  if (error) throw error;
  // For a confirmed account Supabase reports success, sends no email and leaves this list empty.
  if (data.user?.identities?.length === 0) {
    throw new AuthApiError('User already registered', 422, 'user_already_exists');
  }
}

/** Whether Google is switched on in Supabase. The phone apps don't offer it yet. */
export async function isGoogleSignInOn(): Promise<boolean> {
  if (Platform.OS !== 'web' || !supabaseEnv) return false;
  try {
    const response = await fetch(`${supabaseEnv.url}/auth/v1/settings`, {
      headers: { apikey: supabaseEnv.anonKey },
    });
    const settings = (await response.json()) as { external?: { google?: boolean } };
    return settings.external?.google === true;
  } catch {
    return false;
  }
}

/** Leaves for Google, which comes back to /auth/callback with a code, like an email link. */
export async function signInWithGoogle() {
  const { error } = await getSupabase().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: emailRedirectUrl(), queryParams: { prompt: 'select_account' } },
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

/** Sends a link to the old and the new address. The email changes once both are opened. */
export async function requestEmailChange(email: string) {
  const { error } = await getSupabase().auth.updateUser(
    { email },
    { emailRedirectTo: emailRedirectUrl() },
  );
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

const linkTypes = ['email', 'recovery', 'email_change'] as const;
type EmailLinkType = (typeof linkTypes)[number];

export type EmailLink =
  | { kind: 'token'; tokenHash: string; type: EmailLinkType }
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
  const type = linkTypes.find((known) => known === first('type'));
  if (tokenHash && type) {
    return { kind: 'token', tokenHash, type };
  }
  const code = first('code');
  return code ? { kind: 'code', code } : null;
}

/** Signs the user in from an email link and says where they should go next. */
export async function openEmailLink(
  link: Exclude<EmailLink, { kind: 'error' }>,
): Promise<'app' | 'reset-password' | 'other-email'> {
  const { auth } = getSupabase();
  if (link.kind === 'token') {
    const { data, error } = await auth.verifyOtp({ token_hash: link.tokenHash, type: link.type });
    if (error) throw error;
    // The first of the two links that change an email. The second one signs in.
    if (link.type === 'email_change' && !data.session) return 'other-email';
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
