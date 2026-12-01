import { ITask } from './task.entity';

export interface ITaskRepository {
  save(t: ITask): Promise<void>;
}
