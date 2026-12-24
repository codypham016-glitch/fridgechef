import { AuthError, FunctionsHttpError } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { ZodError } from 'zod';

import { getSupabase } from './supabase/client';
import { supabaseEnv } from './supabase/env';

const MAX_PER_SESSION = 20;
const sent = new Set<string>();
let screen = '';

/** The screen someone is on, by its file name, so it never holds an id. */
export const setScreen = (name: string) => {
  screen = name;
};

type DatabaseError = { code: string; message: string };
const isDatabaseError = (error: unknown): error is DatabaseError =>
  typeof error === 'object' && error !== null && 'code' in error && 'message' in error;

/** Lost connections, expired sessions and answers the app has words for are part of normal use. */
function isExpected(error: unknown): boolean {
  if (error instanceof AuthError || error instanceof FunctionsHttpError) return true;
  if (error instanceof Error && error.name === 'AiError') return true;
  if (isDatabaseError(error)) {
    // An empty code is a request that never arrived. P0… are raised by our own functions.
    return !error.code || error.code.startsWith('P0') || error.code.startsWith('PGRST');
  }
  const text = error instanceof Error ? error.message : String(error);
  return /fetch|network|load failed|importing|dynamically|loading (module|chunk)|abort|timed? ?out/i.test(
    text,
  );
}

/** Values in quotes, numbers and addresses can be something a person wrote. */
export const scrub = (text: string) =>
  text
    .replace(/\S+@\S+/g, '[email]')
    .replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '[id]')
    .replace(/"[^"]*"|'[^']*'|`[^`]*`/g, '[text]')
    .replace(/\d{3,}/g, '[number]');

export function describeError(error: unknown): { message: string; stack: string | null } {
  if (error instanceof ZodError) {
    const fields = error.issues.map((issue) => `${issue.path.join('.')} ${issue.code}`).join(', ');
    return { message: `Unexpected answer: ${fields}`, stack: null };
  }
  if (isDatabaseError(error) && !(error instanceof Error)) {
    return { message: `Database ${error.code}: ${scrub(error.message)}`, stack: null };
  }
  if (!(error instanceof Error)) return { message: scrub(String(error)), stack: null };
  // The first line of a stack repeats the message, before it is cleaned.
  const stack = error.stack
    ?.split('\n')
    .filter((line) => /^\s*at |@/.test(line))
    .join('\n');
  return { message: `${error.name}: ${scrub(error.message)}`, stack: stack ?? null };
}

/** Tells the project owner about a fault in the app. Never throws, and never holds anything up. */
export function reportError(error: unknown): void {
  if (!supabaseEnv || isExpected(error)) return;
  const { message, stack } = describeError(error);
  if (__DEV__) console.warn('Would report:', message);
  if (sent.has(message) || sent.size >= MAX_PER_SESSION) return;
  sent.add(message);
  getSupabase()
    .rpc('report_app_error', {
      p_message: message.slice(0, 300),
      p_stack: stack?.slice(0, 2000) ?? '',
      p_screen: screen.slice(0, 100),
      p_platform: `${Platform.OS} ${Platform.Version ?? ''}`.trim().slice(0, 40),
      p_app_version: Constants.expoConfig?.version ?? 'unknown',
    })
    .then(
      () => {},
      () => {},
    );
}

type NativeErrors = {
  getGlobalHandler: () => (error: unknown, fatal?: boolean) => void;
  setGlobalHandler: (handler: (error: unknown, fatal?: boolean) => void) => void;
};

/** Reports what nothing else caught. Called once, when the app starts. */
export function watchForErrors(): void {
  if (Platform.OS === 'web') {
    window.addEventListener('error', (event) => event.error && reportError(event.error));
    window.addEventListener('unhandledrejection', (event) => reportError(event.reason));
    return;
  }
  const native = (globalThis as { ErrorUtils?: NativeErrors }).ErrorUtils;
  if (!native) return;
  const previous = native.getGlobalHandler();
  native.setGlobalHandler((error, fatal) => {
    reportError(error);
    previous(error, fatal);
  });
}
