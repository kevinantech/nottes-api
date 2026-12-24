import { z } from 'zod';

export const DeleteTaskSchema = z.object({
  id: z.uuid(),
});

export type DeleteTaskInput = z.infer<typeof DeleteTaskSchema>;
