import { z } from 'zod';
import { ErrorCode } from '../../../../shared/domain/error-code';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
} from '../../../domain/task/task.constants';
import { DateTimeSchema } from '../../../../shared/application/date-time.schema';
import { TaskStatus } from '../../../domain/task/enum/task-status.enum';

export const UpdateTaskSchema = z
  .object({
    id: z.uuid(),
    title: z.string().max(MAX_TITLE_LENGTH).optional(),
    description: z.string().max(MAX_DESCRIPTION_LENGTH).optional(),
    status: z.enum(TaskStatus).optional(),
    dueDate: DateTimeSchema.optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.status !== undefined ||
      data.dueDate !== undefined,
    { error: ErrorCode.UPDATE_PAYLOAD_EMPTY },
  ); // TODO: Review how the error is. (debugging)

export type UpdateTaskSchemaInput = z.input<typeof UpdateTaskSchema>;
export type UpdateTaskSchemaOutput = z.output<typeof UpdateTaskSchema>;
