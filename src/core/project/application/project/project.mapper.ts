import { MemberRole } from '../../domain/member/member-role.enum';
import {
  IProject,
  IProjectResponse,
} from '../../domain/project/project.entity';

export class ProjectMapper {
  public static toResponse(entity: IProject): IProjectResponse {
    return {
      id: entity.id,
      title: entity.title,
      description: entity.description,
      ownerId: entity.ownerId,
      memberCount: entity.memberCount,
      createdAt: entity.createdAt.toISOString(),
    };
  }

  // project.mapper.ts
  static toUserProjectResponse(
    project: IProject,
    role: MemberRole,
  ): IProjectResponse & { role: MemberRole } {
    return {
      ...this.toResponse(project),
      role,
    };
  }
}
