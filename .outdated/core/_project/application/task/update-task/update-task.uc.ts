import { Inject, Injectable } from '../../../../../di';
import { parseInput } from '../../../../application/parse-input';
import { ErrorCode } from '../../../../domain/error-code';
import { AppException } from '../../../../_shared/domain/exception';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { TaskResponse } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import {
  ProjectAccessPolicy,
  ProjectPermission,
} from '../../../../../modules/project/domain/project-access.policy';
import { TaskMapper } from '../task.mapper';
import { UpdateTaskSchema } from './update-task.schema';

@Injectable()
export class UpdateTask {
  constructor(
    @Inject('ITaskRepository') private readonly taskRepository: ITaskRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  /**
   * Permite editar los datos básicos de una tarea: título, descripción y fecha límite.
   *
   * 1. Verificar que el usuario que ejecuta la acción pertenezca al proyecto.
   * 2. Verificar que el usuario que ejecuta la acción tenga los permisos necesarios.
   * 3. Verificar que la tarea esté aún abierta.
   * @param raw
   * @param actorId
   * @returns
   */
  async execute(raw: unknown, actorId: string): Promise<TaskResponse> {
    const input = parseInput(UpdateTaskSchema, raw);

    const task = await this.taskRepository.findById(input.id);
    if (!task) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    const actorMember = await this.memberRepository.findByProjectAndUser(
      task.projectId,
      actorId,
    );

    if (!actorMember) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    if (
      !ProjectAccessPolicy.can(actorMember.role, ProjectPermission.TASK_UPDATE)
    ) {
      throw new AppException(ErrorCode.PROJECT_PERMISSION_DENIED);
    }

    if (task.closedAt) {
      throw new AppException(ErrorCode.TASK_ALREADY_CLOSED);
    }

    const updated = await this.taskRepository.updateById(task.projectId, {
      title: input.title,
      description: input.description,
      status: input.status,
      dueDate: input.dueDate,
      updatedAt: new Date(),
    });

    if (!updated) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    return await TaskMapper.toRespose(updated);
  }
}
