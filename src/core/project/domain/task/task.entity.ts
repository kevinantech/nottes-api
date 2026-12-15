import { TaskCloseReason } from './enum/task-close-reason';
import { TaskStatus } from './enum/task-status.enum';
import { v4 as uuid } from 'uuid';

export interface ITask {
  id: string;
  title: string;
  description: string | null;
  projectId: string;
  creatorId: string;
  assigneeId: string | null;
  status: TaskStatus;
  dueDate: Date | null;
  closeReason: TaskCloseReason | null;
  closeNote: string | null;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskResponse {
  id: string;
  title: string;
  description: string | null;
  projectId: string;
  /* creatorId: string; */
  /* assigneeId: string | null; */
  status: TaskStatus;
  dueDate: string | null; /* Date ISOString */
  closeReason: TaskCloseReason | null;
  closeNote: string | null;
  closedAt: string | null; /* Date ISOString */
  createdAt: string; /* Date ISOString */
  updatedAt: string; /* Date ISOString */
}

export interface ICreateTaskInput {
  title: string;
  description: string | null;
  projectId: string;
  creatorId: string;
  assigneeId: string | null;
  dueDate: Date | null;
}

export interface TaskFilter {
  /**
   * Filtra por estado de la tarea.
   */
  status?: TaskStatus;

  /**
   * Devuelve solo las tareas asignadas a un usuario específico.
   * Tiene prioridad sobre `hasAssignee`: no se puede combinar con
   * `hasAssignee`, porque serían criterios contradictorios.
   */
  assigneeId?: string;

  /**
   * Filtra dependiendo de si las tareas tienen usuarios asignados.
   * - `true`: solo tareas con alguien asignado.
   * - `false`: solo tareas sin asignar.
   * - `undefined`: no filtra.
   */
  hasAssignee?: boolean;

  /**
   * Incluye las tareas cerradas (con `closedAt` definido).
   * - `false`: las excluye.
   * - `true`: aparecen junto a las abiertas.
   */
  includeClosed: boolean;
}

export class Task implements ITask {
  readonly id: string;
  readonly title: string;
  readonly description: string | null;
  readonly projectId: string;
  readonly creatorId: string;
  readonly assigneeId: string | null;
  readonly status: TaskStatus;
  readonly dueDate: Date | null;
  readonly closeReason: TaskCloseReason | null;
  readonly closeNote: string | null;
  readonly closedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(t: ITask) {
    this.id = t.id;
    this.title = t.title;
    this.description = t.description;
    this.projectId = t.projectId;
    this.creatorId = t.creatorId;
    this.assigneeId = t.assigneeId;
    this.status = t.status;
    this.dueDate = t.dueDate;
    this.closeReason = t.closeReason;
    this.closeNote = t.closeNote;
    this.closedAt = t.closedAt;
    this.createdAt = t.createdAt;
    this.updatedAt = t.updatedAt;
  }

  static create(input: ICreateTaskInput): ITask {
    const now = new Date();
    return new Task({
      id: uuid(),
      title: input.title,
      description: input.description,
      projectId: input.projectId,
      creatorId: input.creatorId,
      assigneeId: input.assigneeId,
      status: TaskStatus.TODO,
      dueDate: input.dueDate,
      closeReason: null,
      closeNote: null,
      closedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }
}
