import { TaskCloseReason } from './enum/task-close-reason';
import { TaskStatus } from './enum/task-status.enum';
import { ITask, TaskFilter } from './task.entity';

export interface TaskCursor {
  id: string;
  createdAt: Date;
}

export interface FindTasksByProjectParams {
  projectId: string;
  filter: TaskFilter;
  after?: TaskCursor;
  limit: number;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  assigneeId?: string | null;
  status?: TaskStatus;
  dueDate?: Date | null;
  closeReason?: TaskCloseReason | null;
  closeNote?: string | null;
  closedAt?: Date | null;
  updatedAt: Date;
}

export interface ITaskRepository {
  save(t: ITask): Promise<ITask>;

  /**
   * Permite consultar las tareas de un proyecto con filtros y paginación por cursor.
   *
   * @param params Parámetros de la consulta.
   * @param params.projectId Proyecto del que se consultan las tareas.
   * @param params.filter Criterios de filtrado.
   * @param params.after Cursor de la última tarea de la página anterior.
   * @param params.limit Máximo de tareas a devolver.
   * @returns Lista de tareas que cumplen con los criterios de búsqueda.
   */
  findByProject(p: FindTasksByProjectParams): Promise<ITask[]>;

  findById(id: string): Promise<ITask | null>;

  updateById(id: string, payload: UpdateTaskPayload): Promise<ITask | null>;

  deleteById(id: string): Promise<ITask | null>;
}
