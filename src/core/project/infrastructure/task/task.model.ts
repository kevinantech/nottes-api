import { model, Schema } from 'mongoose';
import { ITask } from '../../domain/task/task.entity';
import { TaskStatus } from '../../domain/task/enum/task-status.enum';
import { TaskCloseReason } from '../../domain/task/enum/task-close-reason';

const TaskSchema = new Schema<ITask>(
  {
    id: {
      type: String,
      unique: true,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: null,
    },
    projectId: {
      type: String,
      required: true,
    },
    creatorId: {
      type: String,
      required: true,
    },
    assigneeId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: Object.values(TaskStatus),
      required: true,
    },
    closeReason: {
      type: String,
      enum: [...Object.values(TaskCloseReason), null],
      default: null,
    },
    closeNote: {
      type: String,
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      required: true,
    },
    updatedAt: {
      type: Date,
      required: true,
    },
  },
  { versionKey: false },
);

/**
 * Facilita la consulta mediante un cursor (projectId (ASC), createdAt (DESC), id (DESC))
 * para paginación eficiente.
 */
TaskSchema.index({ projectId: 1, createdAt: -1, id: -1 });

const TaskModel = model('tasks', TaskSchema);
export { TaskModel };
