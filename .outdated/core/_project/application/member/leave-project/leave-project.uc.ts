import { Inject, Injectable } from '../../../../../di';
import { AppException } from '../../../../_shared/domain/exception';
import { IUnitOfWork } from '../../../../_shared/domain/unit-of-work.interface';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { IProjectRepository } from '../../../../../modules/project/domain/project.repository.interface';
import { IMemberResponse } from '../member.dto';
import { MemberMapper } from '../member.mapper';
import { ProjectAccessService } from '../../project/project-access.service';
import { IUserRepository } from '../../../../../modules/identity/domain/user.repository.interface';

@Injectable()
export class LeaveProjectService {
  constructor(
    @Inject('ProjectAccessService')
    private readonly accessService: ProjectAccessService,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
    @Inject('IUserRepository') private readonly userRepository: IUserRepository,
    @Inject('IUnitOfWork') private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(projectId: string, actorId: string): Promise<IMemberResponse> {
    const { project } = await this.accessService.ensureCanLeave(
      projectId,
      actorId,
    );

    const removed = await this.unitOfWork.run(async (tx) => {
      const deleted = await this.memberRepository.delete(
        project.id,
        actorId,
        tx,
      );
      if (!deleted) throw new AppException('Miembro no encontrado', 404);

      const released = await this.projectRepository.releaseMemberSlot(
        project.id,
        tx,
      );
      if (!released) {
        throw new AppException(
          'No se pudo actualizar el contador de miembros del proyecto',
          409,
        );
      }

      const releasedMembership =
        await this.userRepository.releaseMembershipSlot(actorId, tx);
      if (!releasedMembership) {
        throw new AppException(
          'No se pudo actualizar el contador de membresías del usuario',
          409,
        );
      }

      return deleted;
    });

    return MemberMapper.toResponse(removed);
  }
}

