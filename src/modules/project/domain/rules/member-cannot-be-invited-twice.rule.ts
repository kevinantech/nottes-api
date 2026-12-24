import { IBusinessRule } from '../../../../core/domain/business-rule';
import { ErrorCode } from '../../../../core/domain/error-code';
import { ProjectMember } from '../project-member';

export class MemberCannotBeInvitedTwiceRule implements IBusinessRule {
  public readonly code: ErrorCode = ErrorCode.MEMBER_CANNOT_BE_INVITED_TWICE;

  constructor(
    private readonly members: ProjectMember[],
    private readonly userId: string,
  ) {}

  isBroken(): boolean {
    return this.members.some((m) => m.id === this.userId);
  }
}
