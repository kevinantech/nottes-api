import { QueryFilter } from 'mongoose';
import { Injectable } from '../../../../di';
import { ITask } from '../../domain/task/task.entity';
import {
  FindTasksByProjectParams,
  ITaskRepository,
  UpdateTaskPayload,
} from '../../domain/task/task.repository.interface';
import { TaskModel } from './task.model';

@Injectable()
export class TaskRepository implements ITaskRepository {
  constructor() {}

  async save(t: ITask): Promise<ITask> {
    return await new TaskModel(t).save();
  }

  async findById(id: string): Promise<ITask | null> {
    return await TaskModel.findOne({ id }).lean().exec();
  }

  /**
   * Permite consultar las tareas de un proyecto.
   *
   * @param params Parámetros de la consulta.
   * @param params.projectId ID del proyecto.
   * @param params.filter Criterios de filtrado.
   * @param params.after Cursor de la última tarea de la página anterior.
   * @param params.limit Máximo de tareas a devolver.
   * @returns Lista de tareas especificadas.
   */
  async findByProject({
    projectId,
    filter,
    after,
    limit,
  }: FindTasksByProjectParams): Promise<ITask[]> {
    const query: QueryFilter<ITask> = { projectId };

    if (filter.status) query.status = filter.status;

    if (filter.assigneeId) query.assigneeId = filter.assigneeId;

    /**
     * $ne (not equal): https://www.mongodb.com/docs/manual/reference/operator/query/ne/
     */
    if (filter.hasAssignee === true) query.assigneeId = { $ne: null };

    if (filter.hasAssignee === false) query.assigneeId = null;

    if (!filter.includeClosed) query.closedAt = null;

    if (after) {
      /**
       * Permite consultar las tareas posteriores al cursor (de mas reciente a mas antiguas).
       * En caso de que varias tareas tengan el mismo createdAt, se apoya en el id para distinguirlas,
       * Esto evita posibles duplicados o que se omitan ciertas tareas entre páginas.
       * NOTE: Los operadores $lt dependen del orden del sort: si este cambia, deben cambiar a $gt.
       *
       * $lt (less than): https://www.mongodb.com/docs/manual/reference/operator/query/lt/
       */
      query.$or = [
        {
          createdAt: { $lt: after.createdAt },
        },
        {
          createdAt: after.createdAt,
          id: { $lt: after.id },
        },
      ];
    }

    return await TaskModel.find(query)
      .limit(limit)
      .sort({ createdAt: -1, id: -1 })
      .lean()
      .exec();
  }

  async updateById(
    id: string,
    payload: UpdateTaskPayload,
  ): Promise<ITask | null> {
    const cleanedPayload = Object.entries(payload).reduce(
      (acc, [key, value]) => {
        if (value !== undefined) acc[key] = value;
        return acc;
      },
      {} as UpdateTaskPayload,
    );

    return await TaskModel.findOneAndUpdate({ id }, cleanedPayload, {
      returnDocument: 'after',
    });
  }

  async deleteById(id: string): Promise<ITask | null> {
    return await TaskModel.findOneAndDelete(
      { id },
      { returnDocument: 'before' },
    )
      .lean()
      .exec();
  }
}
