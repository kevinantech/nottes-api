import { Inject, Injectable } from '../../../../../di';
import { MemberRole } from '../../../domain/member/member-role.enum';
import { IMemberRepository } from '../../../domain/member/member.repository.interface';
import {
  IProject,
  IProjectResponse,
} from '../../../domain/project/project.entity';
import { IProjectRepository } from '../../../../../modules/project/domain/project.repository.interface';
import { ProjectMapper } from '../../../../../modules/project/application/shared/project.mapper';

@Injectable()
export class ListUserProjectsUseCase {
  constructor(
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
    @Inject('IMemberRepository')
    private readonly memberRepository: IMemberRepository,
  ) {}

  async execute(
    userId: string,
  ): Promise<(IProjectResponse & { role: MemberRole })[]> {
    const memberships = await this.memberRepository.findByUserId(userId);
    if (memberships.length === 0) return [];

    const projects = await this.projectRepository.findByIds(
      memberships.map((m) => m.id),
    );

    const projectById = new Map<string, IProject>(
      projects.map((p) => [p.id, p]),
    );

    return memberships.flatMap((m) => {
      const project = projectById.get(m.id);
      if (!project) return [];
      return [ProjectMapper.toUserProjectResponse(project, m.role)];
    });
  }
}
