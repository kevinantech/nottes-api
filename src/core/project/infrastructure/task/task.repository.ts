import { Injectable } from '../../../../di';
import { ITask } from '../../domain/task/task.entity';
import { ITaskRepository } from '../../domain/task/task.repository.interface';
import { TaskModel } from './task.model';

@Injectable()
export class TaskRepository implements ITaskRepository {
  constructor() {}
  async save(t: ITask): Promise<void> {
    await new TaskModel(t).save();
  }
}
