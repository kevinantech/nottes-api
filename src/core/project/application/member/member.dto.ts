import { MemberRole } from '../../domain/member/member-role.enum';

export interface IMemberResponse {
  id: string;
  projectId: string;
  userId: string;
  role: MemberRole;
  joinedAt: string;
  invitedBy?: string;
}
