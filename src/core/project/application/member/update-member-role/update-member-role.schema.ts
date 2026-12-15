import { z } from 'zod';
import { MemberRole } from '../../../domain/member/member-role.enum';

const AssignableMemberRoleSchema = z.enum([
  MemberRole.ADMIN,
  MemberRole.MEMBER,
  MemberRole.VIEWER,
]);

export const UpdateProjectMemberRoleSchema = z.object({
  role: AssignableMemberRoleSchema,
});

export type UpdateProjectMemberRoleInput = z.infer<
  typeof UpdateProjectMemberRoleSchema
>;
