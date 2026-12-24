import { z } from 'zod';
export const GetTaskSchema = z.object({
  taskId: z.uuid(),
});

export type GetTaskInput = z.infer<typeof GetTaskSchema>;
