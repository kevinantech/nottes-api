import { Inject, Injectable } from '../../../../../di';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import { IMemberResponse } from '../member.dto';
import { MemberMapper } from '../member.mapper';
import { ProjectAccessService } from '../../project/project-access.service';

@Injectable()
export class ListProjectMembersService {
  constructor(
    @Inject('ProjectAccessService')
    private readonly accessService: ProjectAccessService,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  async execute(
    projectId: string,
    actorId: string,
  ): Promise<IMemberResponse[]> {
    await this.accessService.ensureMembership(projectId, actorId);

    const members = await this.memberRepository.findByProjectId(projectId);

    return members.map(MemberMapper.toResponse);
  }
}

