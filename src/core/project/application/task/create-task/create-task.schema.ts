import { z } from 'zod';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
} from '../../../domain/task/task.constants';
import { DateTimeSchema } from '../../../../shared/application/date-time.schema';

export type CreateTaskRawInput = {};

// TODO: Remover mensajes de error en español.
export const CreateTaskSchema = z.object({
  projectId: z.uuid(),
  title: z
    .string()
    .trim()
    .min(1, 'El título es requerido')
    .max(
      MAX_TITLE_LENGTH,
      `El título no puede exceder los ${MAX_TITLE_LENGTH} caracteres`,
    ),
  description: z
    .string()
    .trim()
    .max(
      MAX_DESCRIPTION_LENGTH,
      `La descripción no puede exceder los ${MAX_DESCRIPTION_LENGTH} caracteres`,
    )
    .nullable()
    .default(null),
  assigneeId: z.uuid().nullable().default(null),
  dueDate: DateTimeSchema.nullable().default(null),
});

export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;
