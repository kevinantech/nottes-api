import { z } from 'zod';

export const AssignTaskSchema = z.object({
  id: z.uuid(),
  assigneeId: z.uuid().nullable(),
});

export type AssignTaskSchemaInfer = z.infer<typeof AssignTaskSchema>;
