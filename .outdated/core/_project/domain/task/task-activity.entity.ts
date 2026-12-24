import { v4 as uuid } from 'uuid';
import { ITask } from './task.entity';

export enum TaskActivityAction {
  CREATED = 'CREATED',
  UPDATED = 'UPDATED',
  STATUS_CHANGED = 'STATUS_CHANGED',
  ASSIGNED = 'ASSIGNED',
  UNASSIGNED = 'UNASSIGNED',
  CANCELED = 'CANCELED',
  REOPENED = 'REOPENED',
}

export interface ITaskFieldChange {
  field: keyof Pick<
    ITask,
    'title' | 'description' | 'status' | 'assigneeId' | 'dueDate'
  >;
  from: string | null;
  to: string | null;
}

export interface ITaskActivity {
  id: string;
  taskId: string;
  projectId: string;
  actorId: string;
  action: TaskActivityAction;
  changes: ITaskFieldChange[];
  createdAt: Date;
}

export interface ICreateTaskActivityInput {
  taskId: string;
  projectId: string;
  actorId: string;
  action: TaskActivityAction;
  changes: ITaskFieldChange[];
}

export class TaskActivity {
  private constructor(private readonly _data: ITaskActivity) {}

  static create(input: ICreateTaskActivityInput): TaskActivity {
    return new TaskActivity({
      id: uuid(),
      taskId: input.taskId,
      projectId: input.projectId,
      actorId: input.actorId,
      action: input.action,
      changes: input.changes,
      createdAt: new Date(),
    });
  }

  static reconstitute(data: ITaskActivity): TaskActivity {
    return new TaskActivity({ ...data });
  }

  get id(): string {
    return this._data.id;
  }

  get taskId(): string {
    return this._data.taskId;
  }

  get projectId(): string {
    return this._data.projectId;
  }

  get actorId(): string {
    return this._data.actorId;
  }

  get action(): TaskActivityAction {
    return this._data.action;
  }

  get change(): ITaskFieldChange[] {
    return [...this._data.changes];
  }

  get createdAt(): Date {
    return this._data.createdAt;
  }

  toPlainObject(): ITaskActivity {
    return {
      ...this._data,
      changes: [...this._data.changes],
    };
  }
}
