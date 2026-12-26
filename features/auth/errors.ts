import { brand } from '@/constants/brand';
import { isAuthApiError, isAuthRetryableFetchError } from '@supabase/supabase-js';

const messages: Record<string, string> = {
  invalid_credentials: "That email and password don't match. Check both and try again.",
  email_not_confirmed: 'Confirm your email before signing in. We can send the link again.',
  user_already_exists:
    'There is already an account with this email. Sign in instead, or reset your password.',
  email_exists: 'There is already an account with this email. Try signing in.',
  weak_password: 'Choose a stronger password: at least 8 characters with a letter and a number.',
  same_password: 'Choose a password you have not used for this account.',
  over_email_send_rate_limit: 'We just sent you an email. Wait a minute before asking for another.',
  over_request_rate_limit: 'Too many attempts. Wait a few minutes and try again.',
  otp_expired: 'This link has expired or was already used.',
  signup_disabled: 'New accounts are closed right now.',
};

/** Plain-language text for a failed auth request. Never shows raw server messages. */
export function authErrorMessage(error: unknown): string {
  if (isAuthRetryableFetchError(error)) {
    return `We couldn't reach ${brand.name}. Check your connection and try again.`;
  }
  if (isAuthApiError(error) && error.code && messages[error.code]) return messages[error.code]!;
  return 'Something went wrong. Please try again.';
}

export function isUnconfirmedEmail(error: unknown): boolean {
  return isAuthApiError(error) && error.code === 'email_not_confirmed';
}
