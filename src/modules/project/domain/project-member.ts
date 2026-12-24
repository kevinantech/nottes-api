import { v4 as uuid } from 'uuid';

export enum ProjectRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
}

/** @internal */
export type PersistedProjectMember = {
  id: string;
  userId: string;
  role: ProjectRole;
  joinedAt: Date;
};

export class ProjectMember {
  private constructor(
    public readonly id: string,
    public readonly userId: string,
    private _role: ProjectRole,
    public readonly joinedAt: Date,
  ) {}

  get role() {
    return this._role;
  }

  static create(userId: string, role: ProjectRole): ProjectMember {
    return new ProjectMember(uuid(), userId, role, new Date());
  }

  changeRole(target: ProjectRole): void {
    this._role = target;
  }

  isOwner(): boolean {
    return this.role === ProjectRole.OWNER;
  }

  public static fromPersistence(
    persisted: PersistedProjectMember,
  ): ProjectMember {
    return new ProjectMember(
      persisted.id,
      persisted.userId,
      persisted.role,
      persisted.joinedAt,
    );
  }
}
