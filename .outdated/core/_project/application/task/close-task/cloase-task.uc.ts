import { Inject, Injectable } from '../../../../../di';
import { parseInput } from '../../../../application/parse-input';
import { ErrorCode } from '../../../../domain/error-code';
import { AppException } from '../../../../_shared/domain/exception';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { TaskCloseReason } from '../../../domain/task/enum/task-close-reason';
import { TaskStatus } from '../../../domain/task/enum/task-status.enum';
import { TaskResponse } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import {
  ProjectAccessPolicy,
  ProjectPermission,
} from '../../../../../modules/project/domain/project-access.policy';
import { TaskMapper } from '../task.mapper';
import { CloseTaskSchema } from './close-task.schema';

@Injectable()
export class CloseTask {
  constructor(
    @Inject('ITaskRepository') private readonly taskRepository: ITaskRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  /**
   * Cierra una tarea formalmente.
   *
   * 1. Verificar que la tarea exista.
   * 2. Verificar que el usuario que ejecuta la acción pertenezca al proyecto.
   * 3. Verificar que el usuario que ejecuta la acción tenga los permisos necesarios.
   * 4. Verificar que la tarea aún este abierta.
   * 5. Si el motivo de cierre es COMPLETED transiciona automáticamente el estado a DONE.
   * @param raw
   * @param actorId
   */
  async execute(raw: unknown, actorId: string): Promise<TaskResponse> {
    const input = parseInput(CloseTaskSchema, raw);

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

    const { closeReason, closeNote } = input;

    const status =
      closeReason === TaskCloseReason.COMPLETED ? TaskStatus.DONE : undefined;

    const closedAt = new Date();

    const updated = await this.taskRepository.updateById(input.id, {
      status,
      closeReason,
      closeNote,
      closedAt,
      updatedAt: closedAt,
    });
    if (!updated) throw new AppException(ErrorCode.TASK_NOT_FOUND);
    return TaskMapper.toRespose(updated);
  }
}
