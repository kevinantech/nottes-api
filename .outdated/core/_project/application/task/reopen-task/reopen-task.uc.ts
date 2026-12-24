import { Inject, Injectable } from '../../../../../di';
import { parseInput } from '../../../../application/parse-input';
import { ErrorCode } from '../../../../domain/error-code';
import { AppException } from '../../../../_shared/domain/exception';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { TaskStatus } from '../../../domain/task/enum/task-status.enum';
import { TaskResponse } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import {
  ProjectAccessPolicy,
  ProjectPermission,
} from '../../../../../modules/project/domain/project-access.policy';
import { TaskMapper } from '../task.mapper';
import { ReopenTaskSchema } from './reopen-task.schema';

@Injectable()
export class ReopenTask {
  constructor(
    @Inject('ITaskRepository') private readonly taskRepository: ITaskRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  /**
   * Abre una tarea que fue cerrada anteriormente.
   *
   * 1. Verificar que la tarea exista.
   * 2. Verificar que el usuario que ejecuta la acción pertenezca al proyecto.
   * 3. Verificar que el usuario que ejecuta la acción tenga los permisos necesarios.
   * 4. Verificar que la tarea este cerrada.
   * @param raw
   * @param actorId
   */
  async execute(raw: unknown, actorId: string): Promise<TaskResponse> {
    const { id } = parseInput(ReopenTaskSchema, raw);

    const task = await this.taskRepository.findById(id);
    if (!task) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    const actorMember = await this.memberRepository.findByProjectAndUser(
      task.projectId,
      actorId,
    );

    // No revela la existencia de la tarea a quien no es miembro.
    if (!actorMember) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    if (
      !ProjectAccessPolicy.can(actorMember.role, ProjectPermission.TASK_UPDATE)
    ) {
      throw new AppException(ErrorCode.PROJECT_PERMISSION_DENIED);
    }

    if (task.closedAt === null) {
      throw new AppException(ErrorCode.TASK_ALREADY_OPEN);
    }

    /**
     * Una tarea abierta no puede quedar en DONE: vuelve a IN_PROGRESS.
     * Si se cerró por otro motivo, conserva su estado.
     */
    const status =
      task.status === TaskStatus.DONE ? TaskStatus.IN_PROGRESS : task.status;

    const updated = await this.taskRepository.updateById(id, {
      status,
      closeReason: null,
      closeNote: null,
      closedAt: null,
      updatedAt: new Date(),
    });

    if (!updated) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    return TaskMapper.toRespose(updated);
  }
}
