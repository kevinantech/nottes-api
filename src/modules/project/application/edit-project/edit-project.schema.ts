import { z } from 'zod';
import { MAX_TITLE_LENGTH, MAX_DESCRIPTION_LENGTH } from '../shared/const';
import { ErrorCode } from '../../../../core/domain/error-code';

/**
 * https://zod.dev/api?id=nullish#nullish
 */
export const UpdateProjectSchema = z
  .object({
    id: z.uuid(),
    title: z.string().trim().min(1).max(MAX_TITLE_LENGTH).optional(),
    description: z.string().trim().max(MAX_DESCRIPTION_LENGTH).nullish(),
  })
  .refine(
    (val) => !(val.title === undefined && val.description === undefined),
    { error: ErrorCode.EMPTY_UPDATE },
  );

export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;
