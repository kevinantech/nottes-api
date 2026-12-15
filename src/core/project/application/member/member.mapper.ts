import { IMember } from '../../domain/member/member.entity';
import { IMemberResponse } from './member.dto';

export class MemberMapper {
  static toResponse(member: IMember): IMemberResponse {
    return {
      id: member.id,
      projectId: member.projectId,
      userId: member.userId,
      role: member.role,
      joinedAt: member.joinedAt.toISOString(),
      invitedBy: member.invitedBy,
    };
  }
}
