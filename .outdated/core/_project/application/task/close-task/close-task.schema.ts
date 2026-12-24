import { z } from 'zod';
import { TaskCloseReason } from '../../../domain/task/enum/task-close-reason';
import { MAX_CLOSE_NOTE_LENGTH } from '../../../domain/task/task.constants';

export const CloseTaskSchema = z.object({
  id: z.uuid(),
  closeReason: z.enum(TaskCloseReason),
  closeNote: z.string().max(MAX_CLOSE_NOTE_LENGTH).optional(),
});

export type CloseTaskInput = z.infer<typeof CloseTaskSchema>;
