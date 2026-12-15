import { z } from 'zod';
import { FieldError, ValidationException } from '../domain/exception';
import { ValidationCode } from './validation-code';

const VALIDATION_CODE_SET = new Set<string>(Object.values(ValidationCode));

function mapZodIssue(issue: z.core.$ZodIssue): FieldError {
  const field = issue.path.join('.');

  // 1. Si el esquema define el código en el message (ej. .min(1, ValidationCode.REQUIRED))
  if (VALIDATION_CODE_SET.has(issue.message)) {
    return {
      field,
      code: issue.message,
      ...(issue.code === 'too_small' ? { params: { min: issue.minimum } } : {}),
      ...(issue.code === 'too_big' ? { params: { max: issue.maximum } } : {}),
    };
  }

  // 2. Mapeo automático a partir del código interno de Zod
  switch (issue.code) {
    case 'too_small':
      return {
        field,
        code: ValidationCode.TOO_SHORT,
        params: { min: issue.minimum },
      };
    case 'too_big':
      return {
        field,
        code: ValidationCode.TOO_LONG,
        params: { max: issue.maximum },
      };
    case 'invalid_format':
      return {
        field,
        code: ValidationCode.INVALID_FORMAT,
        params: { format: issue.format },
      };
    case 'invalid_type':
      return {
        field,
        code: ValidationCode.INVALID_TYPE,
      };
    default:
      return {
        field,
        code: ValidationCode.INVALID_VALUE,
      };
  }
}

export function parseInput<TOutput>(
  schema: z.ZodType<TOutput>,
  raw: unknown,
): TOutput {
  const result = schema.safeParse(raw);

  if (!result.success) {
    const issues: FieldError[] = result.error.issues.map(mapZodIssue);
    throw new ValidationException(issues);
  }

  return result.data;
}
