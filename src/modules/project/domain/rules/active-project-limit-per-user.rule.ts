import { IBusinessRule } from '../../../../core/domain/business-rule';
import { ErrorCode } from '../../../../core/domain/error-code';

export const ACTIVE_PROJECT_LIMIT_PER_USER = 5;

export class ActiveProjectLimitPerUserRule implements IBusinessRule {
  readonly code = ErrorCode.ACTIVE_PROJECT_LIMIT_REACHED;
  readonly meta = { limit: ACTIVE_PROJECT_LIMIT_PER_USER };

  constructor(private readonly activeProjectsCount: number) {}

  isBroken(): boolean {
    return this.activeProjectsCount >= ACTIVE_PROJECT_LIMIT_PER_USER;
  }
}
