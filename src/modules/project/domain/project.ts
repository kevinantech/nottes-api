import { v4 as uuid } from 'uuid';
import { checkRule } from '../../../core/domain/business-rule';
import { Entity } from '../../../core/domain/entity';
import { ProjectCreatedDomainEvent } from './events/project-created.event';
import { ProjectMember, ProjectRole } from './project-member';
import { ProjectPermission } from './project-permission';
import { ActiveProjectLimitPerUserRule } from './rules/active-project-limit-per-user.rule';
import { ActorMustHavePermissionRule } from './rules/actor-must-have-permission.rule';

/** @internal */
type CreateProjectInput = {
  title: string;
  description: string | null;
  ownerId: string;
};

/** @internal */
type CreateProjectContext = { membershipCount: number };

/** @internal */
type UpdateProjectInfoInput = { title?: string; description?: string | null };

/** @internal */
type UpdateProjectInfoContext = { actor: ProjectMember };

/** @internal */
export type PersistedProject = {
  id: string;
  title: string;
  description: string | null;
  ownerId: string;
  members: ProjectMember[];
  createdAt: Date;
  archivedAt: Date | null;
};

export class Project extends Entity {
  private constructor(
    public readonly id: string,
    private _title: string,
    private _description: string | null,
    public readonly ownerId: string,
    private readonly _members: ProjectMember[],
    public readonly createdAt: Date,
    private _archivedAt: Date | null,
  ) {
    super();
  }

  get title() {
    return this._title;
  }
  get description() {
    return this._description;
  }
  get archivedAt() {
    return this._archivedAt;
  }
  get members() {
    return [...this._members];
  }

  public static create(
    input: CreateProjectInput,
    context: CreateProjectContext,
  ): Project {
    checkRule(new ActiveProjectLimitPerUserRule(context.membershipCount));

    const owner = ProjectMember.create(input.ownerId, ProjectRole.OWNER);

    const project = new Project(
      uuid(),
      input.title,
      input.description,
      input.ownerId,
      [owner],
      new Date(),
      null,
    );

    project.addDomainEvent(
      new ProjectCreatedDomainEvent(project.id, project.ownerId),
    );

    return project;
  }

  public updateInfo(
    input: UpdateProjectInfoInput,
    context: UpdateProjectInfoContext,
  ): void {
    checkRule(
      new ActorMustHavePermissionRule(
        context.actor.role,
        ProjectPermission.PROJECT_UPDATE,
      ),
    );

    if (Object.values(input).every((v) => v === undefined)) {
      throw new Error('Fields to update not provided');
    }

    if (input.title !== undefined) this._title = input.title;
    if (input.description !== undefined) this._description = input.description;

    this.addDomainEvent();
  }

  public static fromPersistence(persisted: PersistedProject): Project {
    return new Project(
      persisted.id,
      persisted.title,
      persisted.description,
      persisted.ownerId,
      persisted.members.map((m) => ProjectMember.fromPersistence(m)),
      persisted.createdAt,
      persisted.archivedAt,
    );
  }
}
