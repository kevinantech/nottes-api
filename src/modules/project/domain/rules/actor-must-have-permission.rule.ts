import { ProjectAccessPolicy } from '../project-access.policy';
import { IBusinessRule } from '../../../../core/domain/business-rule';
import { ErrorCode } from '../../../../core/domain/error-code';
import { ProjectRole } from '../project-member';
import { ProjectPermission } from '../project-permission';

export class ActorMustHavePermissionRule implements IBusinessRule {
  public readonly code: ErrorCode = ErrorCode.PROJECT_PERMISSION_DENIED;

  constructor(
    private readonly actorRole: ProjectRole,
    private readonly permission: ProjectPermission,
  ) {}

  isBroken(): boolean {
    return !ProjectAccessPolicy.can(this.actorRole, this.permission);
  }
}
