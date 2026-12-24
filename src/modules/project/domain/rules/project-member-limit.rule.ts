import { IBusinessRule } from '../../../../core/domain/business-rule';
import { ErrorCode } from '../../../../core/domain/error-code';

export const PROJECT_MEMBER_LIMIT = 20;

export class ProjectMemberLimitRule implements IBusinessRule {
  public readonly code: ErrorCode = ErrorCode.PROJECT_MEMBER_LIMIT_REACHED;
  public readonly meta = { limit: PROJECT_MEMBER_LIMIT };

  constructor(private readonly membersCount: number) {}

  isBroken(): boolean {
    return this.membersCount >= PROJECT_MEMBER_LIMIT;
  }
}
