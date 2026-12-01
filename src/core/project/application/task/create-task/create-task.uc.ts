import { Inject, Injectable } from '../../../../../di';
import { parseInput } from '../../../../shared/application/parse-input';
import { AppException } from '../../../../shared/domain/exception';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { Task } from '../../../domain/task/task.entity';
import { ITaskRepository } from '../../../domain/task/task.repository.interface';
import {
  ProjectAccessPolicy,
  ProjectPermission,
} from '../../project/project-access.policy';
import { CreateTaskSchema } from './create-task.schema';

@Injectable()
export class CreateTaskUseCase {
  constructor(
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  async execute(raw: unknown, actorId: string): Promise<void> {
    const input = parseInput(CreateTaskSchema, raw);
    const projectId = input.projectId;
    const assigneeId = input.assigneeId;

    const actorMember = await this.memberRepository.findByProjectAndUser(
      projectId,
      actorId,
    );

    if (!actorMember) {
      // Por seguridad retornar 404 en vez de 403 (revela información de la existencia del proyecto a un no miembro)
      throw new AppException('Proyecto no encontrado', 404);
    }

    if (
      !ProjectAccessPolicy.can(actorMember.role, ProjectPermission.TASK_CREATE)
    ) {
      throw new AppException('No tienes permisos para crear tareas', 403);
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
        throw new AppException('El usuario no pertenece al proyecto');
      }

      if (!ProjectAccessPolicy.canBeAssignedTask(assigneeMember.role)) {
        throw new AppException('Este miembro no puede recibir tareas');
      }
    }

    await this.taskRepository.save(
      Task.create({ ...input, creatorId: actorId }),
    );
  }
}
