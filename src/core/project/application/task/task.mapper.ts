import { ITask, TaskResponse } from '../../domain/task/task.entity';

export class TaskMapper {
  public static toRespose(entity: ITask): TaskResponse {
    return {
      id: entity.id,
      title: entity.title,
      description: entity.description,
      projectId: entity.projectId,
      status: entity.status,
      dueDate: entity.dueDate ? entity.dueDate.toISOString() : null,
      closeReason: entity.closeReason,
      closeNote: entity.closeNote,
      closedAt: entity.closedAt ? entity.closedAt.toISOString() : null,
      updatedAt: entity.updatedAt.toDateString(),
      createdAt: entity.createdAt.toDateString(),
    };
  }
}
