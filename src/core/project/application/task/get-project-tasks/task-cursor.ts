import { z } from 'zod';

export const TaskCursorSchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime().transform((c) => new Date(c)),
});

export type TaskCursorSchemaInput = z.input<typeof TaskCursorSchema>;
export type TaskCursorSchemaOutput = z.output<typeof TaskCursorSchema>;
