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
import { AssignTaskSchema } from './assign-task.schema';

@Injectable()
export class AssignTask {
  constructor(
    @Inject('ITaskRepository') private readonly taskRepository: ITaskRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  /**
   * Asignación, reasignación y desasignación.
   *
   * 1. Verificar que la tarea exista.
   * 2. Verificar que el usuario que ejecuta la acción pertenezca al proyecto.
   * 3. Verificar que el usuario que ejecuta la acción tenga los permisos necesarios.
   * 4. Verificar que la tarea aún este abierta.
   * 4. En caso de asignar, verificar que el miembro pertenezca al proyecto y pueda recibir tareas.
   * @param raw
   * @param actorId
   */
  async execute(raw: unknown, actorId: string): Promise<TaskResponse> {
    const input = parseInput(AssignTaskSchema, raw);

    const task = await this.taskRepository.findById(input.id);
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

    if (task.closedAt) throw new AppException(ErrorCode.TASK_ALREADY_CLOSED);

    const { assigneeId } = input; // string | null
    if (assigneeId === task.assigneeId) return TaskMapper.toRespose(task);

    if (assigneeId) {
      // Si se autoasigna, reutiliza el miembro ya cargado y evita otra consulta.
      const assigneMember =
        assigneeId === actorId
          ? actorMember
          : await this.memberRepository.findByProjectAndUser(
              task.projectId,
              assigneeId,
            );

      if (!assigneMember) {
        throw new AppException(ErrorCode.PROJECT_MEMBER_NOT_FOUND);
      }

      if (!ProjectAccessPolicy.canBeAssignedTask(assigneMember.role)) {
        throw new AppException(ErrorCode.TASK_ASSIGNEE_NOT_ALLOWED);
      }
    }

    const updated = await this.taskRepository.updateById(input.id, {
      assigneeId: input.assigneeId,
      updatedAt: new Date(),
    });

    if (!updated) throw new AppException(ErrorCode.TASK_NOT_FOUND);

    return TaskMapper.toRespose(updated);
  }
}
