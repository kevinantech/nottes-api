import { Inject, Injectable } from '../../../../../di';
import { parseInput } from '../../../../application/parse-input';
import { ErrorCode } from '../../../../domain/error-code';
import { AppException } from '../../../../_shared/domain/exception';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { Task, TaskResponse } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import {
  ProjectAccessPolicy,
  ProjectPermission,
} from '../../../../../modules/project/domain/project-access.policy';
import { TaskMapper } from '../task.mapper';
import { CreateTaskSchema } from './create-task.schema';

@Injectable()
export class CreateTask {
  constructor(
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  /**
   * Permite crear una nueva tarea en un proyecto.
   * 1. Verifica que el actor sea miembro del proyecto.
   * 2. Verifica que el actor tenga permisos para crear tareas.
   * 3. Si se asigna la tarea a un miembro, verifica que sea miembro del proyecto y que pueda recibir tarea.
   * 4. Guarda la tarea.
   * @param raw
   * @param actorId
   */
  async execute(raw: unknown, actorId: string): Promise<TaskResponse> {
    const input = parseInput(CreateTaskSchema, raw);
    const projectId = input.projectId;
    const assigneeId = input.assigneeId;

    const actorMember = await this.memberRepository.findByProjectAndUser(
      projectId,
      actorId,
    );

    if (!actorMember) {
      // Por seguridad retornar una Not Found (404)
      // en vez de Forbidden (403) (este revelaría información de la existencia del proyecto a un no miembro)
      throw new AppException(ErrorCode.PROJECT_NOT_FOUND);
    }

    if (
      !ProjectAccessPolicy.can(actorMember.role, ProjectPermission.TASK_CREATE)
    ) {
      throw new AppException(ErrorCode.PROJECT_PERMISSION_DENIED);
    }

    if (assigneeId) {
      const assigneeMember =
        actorId === assigneeId
          ? actorMember
          : await this.memberRepository.findByProjectAndUser(
              projectId,
              assigneeId,
            );

      if (!assigneeMember) {
        throw new AppException(ErrorCode.PROJECT_MEMBER_NOT_FOUND);
      }

      if (!ProjectAccessPolicy.canBeAssignedTask(assigneeMember.role)) {
        throw new AppException(ErrorCode.TASK_ASSIGNEE_NOT_ALLOWED);
      }
    }

    return TaskMapper.toRespose(
      await this.taskRepository.save(
        Task.create({ ...input, creatorId: actorId }),
      ),
    );
  }
}
