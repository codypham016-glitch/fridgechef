import { z } from 'zod';

import { describeError, scrub } from '@/services/error-reports';

it('removes what a person may have written from an error', () => {
  expect(scrub('Key (email)=(sam@home.org) for "Oat milk" costs 1234')).toBe(
    'Key [email] for [text] costs [number]',
  );
  expect(scrub('row 3f0c1b52-8d7e-4a66-9d0b-1c2d3e4f5a6b is gone')).toBe('row [id] is gone');
});

it('describes a database error without its values', () => {
  const { message } = describeError({ code: '23505', message: 'duplicate key value "Milk"' });
  expect(message).toBe('Database 23505: duplicate key value [text]');
});

it('names only the fields of an unexpected answer', () => {
  const { error } = z.object({ name: z.string() }).safeParse({ name: 4 });
  expect(describeError(error).message).toBe('Unexpected answer: name invalid_type');
});

it('leaves the message out of the stack', () => {
  const error = new Error('secret "Milk"');
  expect(describeError(error).stack).not.toContain('Milk');
});
