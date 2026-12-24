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
import { DeleteTaskSchema } from './delete-task.schema';

@Injectable()
export class DeleteTask {
  constructor(
    @Inject('ITaskRepository') private readonly taskRepository: ITaskRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  /**
   * Borra una tarea.
   *
   * 1. Verificar que la tarea exista.
   * 2. Verificar que el usuario que ejecuta la acción pertenezca al proyecto.
   * 3. Verificar que el usuario que ejecuta la acción tenga los permisos necesarios.
   * @param raw
   * @param actorId
   */
  async execute(raw: unknown, actorId: string): Promise<TaskResponse> {
    const { id } = parseInput(DeleteTaskSchema, raw);

    const task = await this.taskRepository.findById(id);
    if (!task) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    const actorMember = await this.memberRepository.findByProjectAndUser(
      task.projectId,
      actorId,
    );

    // No revela la existencia de la tarea a quien no es miembro.
    if (!actorMember) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    if (
      !ProjectAccessPolicy.can(actorMember.role, ProjectPermission.TASK_DELETE)
    ) {
      throw new AppException(ErrorCode.PROJECT_PERMISSION_DENIED);
    }

    const deleted = await this.taskRepository.deleteById(id);
    if (!deleted) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    return TaskMapper.toRespose(deleted);
  }
}
