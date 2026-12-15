import { Inject, Injectable } from '../../../../../di';
import { parseInput } from '../../../../shared/application/parse-input';
import { ErrorCode } from '../../../../shared/domain/error-code';
import { AppException } from '../../../../shared/domain/exception';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { ITask, TaskResponse } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import { TaskMapper } from '../task.mapper';
import { GetTaskSchema } from './get-task.schema';

/**
 * 1. Verificar que la tarea exista.
 * 2. Verificar que el que ejecuta la acción pertenezca al proyecto
 */
@Injectable()
export class GetTaskUseCase {
  constructor(
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  async execute(raw: unknown, actorId: string): Promise<TaskResponse> {
    const { taskId } = parseInput(GetTaskSchema, raw);

    const task = await this.taskRepository.findById(taskId);
    if (!task) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    const actorMember = await this.memberRepository.findByProjectAndUser(
      task.projectId,
      actorId,
    );
    if (!actorMember) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    return TaskMapper.toRespose(task);
  }
}
