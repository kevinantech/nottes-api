import z from 'zod';
import { Inject, Injectable } from '../../../../../di';
import { checkRule } from '../../../../_shared/domain/business-rule';
import {
  AppException,
  ValidationException,
} from '../../../../_shared/domain/exception';
import { IUnitOfWork } from '../../../../_shared/domain/unit-of-work.interface';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { ProjectAccessPolicy } from '../../../../../modules/project/domain/project-access.policy';
import { MemberCannotBeModifiedAsOwnerRule } from '../../../domain/member/rules/member-cannot-be-modified-as-owner.rule';
import { IMemberResponse } from '../member.dto';
import { MemberMapper } from '../member.mapper';
import { ProjectAccessService } from '../../project/project-access.service';
import {
  UpdateProjectMemberRoleInput,
  UpdateProjectMemberRoleSchema,
} from './update-member-role.schema';

@Injectable()
export class UpdateProjectMemberRoleService {
  constructor(
    @Inject('ProjectAccessService')
    private readonly accessService: ProjectAccessService,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
    @Inject('IUnitOfWork') private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    projectId: string,
    userId: string,
    raw: UpdateProjectMemberRoleInput,
    actorId: string,
  ): Promise<IMemberResponse> {
    const { data: input, error } = z.safeParse(
      UpdateProjectMemberRoleSchema,
      raw,
    );
    if (error) throw ValidationException.fromZod(error);

    const { actor } = await this.accessService.ensureCanManageMembers(
      projectId,
      actorId,
    );

    const target = await this.memberRepository.findByProjectAndUser(
      projectId,
      userId,
    );
    if (!target) throw new AppException('Miembro no encontrado', 404);

    checkRule(new MemberCannotBeModifiedAsOwnerRule(target.role));

    if (!ProjectAccessPolicy.canModifyMember(actor.role, target.role)) {
      throw new AppException(
        'No tienes permisos para modificar a este miembro',
        403,
      );
    }

    if (!ProjectAccessPolicy.canAssignRole(actor.role, input.role)) {
      throw new AppException('No tienes permisos para asignar ese rol', 403);
    }

    const updated = await this.unitOfWork.run((tx) =>
      this.memberRepository.updateRole(projectId, userId, input.role, tx),
    );

    if (!updated) throw new AppException('Miembro no encontrado', 404);

    return MemberMapper.toResponse(updated);
  }
}

