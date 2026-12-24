import { ValidationException } from '../domain/exception';
import { ValidationCode } from '../../application/validation-code';
import { z } from 'zod';

export interface CursorPagination<T> {
  data: T[];
  hasNextPage: boolean;
  nextCursor?: string;
}

export function encodeCursor(payload: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
}

export function decodeCursor<S extends z.ZodType>(
  cursor: string,
  schema: S,
  field = 'cursor',
): z.output<S> {
  try {
    const raw = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf-8'));
    return schema.parse(raw);
  } catch {
    throw new ValidationException([
      {
        field,
        code: ValidationCode.INVALID_FORMAT,
        params: { format: 'cursor' },
      },
    ]);
  }
}
