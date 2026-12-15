import { z } from 'zod';

export const ReopenTaskSchema = z.object({ id: z.uuid() });

export type ReopenTaskInput = z.infer<typeof ReopenTaskSchema>;
