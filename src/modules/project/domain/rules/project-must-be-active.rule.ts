import { IBusinessRule } from '../../../../core/domain/business-rule';
import { ErrorCode } from '../../../../core/domain/error-code';
import { Project } from '../project';

export class ProjectMustBeActiveRule implements IBusinessRule {
  public readonly code: ErrorCode = ErrorCode.PROJECT_MUST_BE_ACTIVE;

  constructor(private readonly project: Project) {}

  isBroken(): boolean {
    return this.project.archivedAt === null;
  }
}
