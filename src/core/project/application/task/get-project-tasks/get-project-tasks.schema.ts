/**
 * https://zod.dev/api?id=nullish#nullish
 * https://zod.dev/api?id=defaults#defaults
 */
import { z } from 'zod';
import { TaskStatus } from '../../../domain/task/enum/task-status.enum';
import { TaskFilter } from '../../../domain/task/task.entity';

const DEFAULT_LIMIT = 20;
const LimitSchema = z.number().int().min(1).max(50).default(DEFAULT_LIMIT);

const CursorSchema = z.string().optional();

const DEFAULT_TASK_FILTER: TaskFilter = {
  includeClosed: false,
};

const TaskFilterSchema = z
  .object({
    status: z.enum(TaskStatus).optional(),
    assigneeId: z.uuid().optional(),
    hasAssignee: z.boolean().optional(),
    includeClosed: z.boolean().default(false),
  })
  .refine((v) => v.assigneeId === undefined || v.hasAssignee === undefined) // TODO: Review how the error is. (debugging)
  .default(DEFAULT_TASK_FILTER);

export const GetProjectTasksSchema = z.object({
  projectId: z.uuid(),
  limit: LimitSchema,
  cursor: CursorSchema,
  filter: TaskFilterSchema,
});

export type GetProjectTasksSchemaInput = z.input<typeof GetProjectTasksSchema>;
export type GetProjectTasksSchemaOutput = z.output<
  typeof GetProjectTasksSchema
>;
