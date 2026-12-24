import { z } from 'zod';

const email = z.string().trim().pipe(z.email('Enter an email address like name@example.com.'));

// Mirrors the rules in supabase/config.jsonc. The server has the final say.
const newPassword = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .regex(/[a-zA-Z]/, 'Include at least one letter.')
  .regex(/\d/, 'Include at least one number.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name.').max(120, 'Use 120 characters or fewer.'),
  email,
  password: newPassword,
});

export const forgotPasswordSchema = z.object({ email });
export const changeEmailSchema = (current: string) =>
  z.object({
    email: email.refine(
      (value) => value.toLowerCase() !== current.toLowerCase(),
      'This is already your email.',
    ),
  });
export const resetPasswordSchema = z.object({ password: newPassword });
