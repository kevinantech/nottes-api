import { z } from 'zod';
import { FieldError, ValidationException } from '../domain/exception';

export function parseInput<TOutput>(
  schema: z.ZodType<TOutput>,
  raw: unknown,
): TOutput {
  const result = schema.safeParse(raw);

  if (!result.success) {
    const issues: FieldError[] = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    throw new ValidationException(issues);
  }

  return result.data;
}
