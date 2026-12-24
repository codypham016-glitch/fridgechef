import { useState } from 'react';
import type { z } from 'zod';

type FieldErrors<V> = Partial<Record<keyof V, string>>;

/** Small form state helper: a Zod schema, one error per field, and one error for the whole form. */
export function useForm<V extends Record<string, unknown>>(options: {
  schema: z.ZodType<V, V>;
  /** Read once, on first render. */
  initial: V;
  onSubmit: (values: V) => Promise<void>;
  describeError: (error: unknown) => string;
}) {
  const [values, setValues] = useState(options.initial);
  const [errors, setErrors] = useState<FieldErrors<V>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /** Puts back what was being written before. */
  function restore(kept: V) {
    setValues(kept);
    setErrors({});
  }

  function set<K extends keyof V>(field: K, value: V[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  /** Checks all fields, or only the named ones, and shows any errors. */
  function validate(fields?: readonly (keyof V)[]): V | null {
    const result = options.schema.safeParse(values);
    const found: FieldErrors<V> = {};
    for (const issue of result.error?.issues ?? []) {
      const field = issue.path[0] as keyof V;
      if (!fields || fields.includes(field)) found[field] ??= issue.message;
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return null;
    return result.success ? result.data : values;
  }

  async function submit() {
    if (submitting) return;
    setFormError(null);
    const valid = validate();
    if (!valid) return;
    setSubmitting(true);
    try {
      await options.onSubmit(valid);
    } catch (error) {
      setFormError(options.describeError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return { values, set, restore, errors, formError, submitting, submit, validate };
}
