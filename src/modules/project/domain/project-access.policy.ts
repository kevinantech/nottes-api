import { ProjectRole } from './project-member';
import { ProjectPermission } from './project-permission';

const ROLE_PERMISSIONS: Record<ProjectRole, ReadonlySet<ProjectPermission>> = {
  [ProjectRole.OWNER]: new Set([
    ProjectPermission.PROJECT_UPDATE,
    ProjectPermission.PROJECT_ARCHIVE,
    /* ProjectPermission.TASK_CREATE,
    ProjectPermission.TASK_UPDATE,
    ProjectPermission.TASK_DELETE,
    ProjectPermission.MEMBER_ADD,
    ProjectPermission.MEMBER_REMOVE,
    ProjectPermission.MEMBER_UPDATE_ROLE, */
  ]),
  [ProjectRole.ADMIN]: new Set([
    /* ProjectPermission.PROJECT_LEAVE,
    ProjectPermission.TASK_CREATE,
    ProjectPermission.TASK_UPDATE,
    ProjectPermission.TASK_DELETE,
    ProjectPermission.MEMBER_ADD,
    ProjectPermission.MEMBER_REMOVE,
    ProjectPermission.MEMBER_UPDATE_ROLE, */
  ]),
  [ProjectRole.MEMBER]: new Set([
    /* ProjectPermission.PROJECT_LEAVE,
    ProjectPermission.TASK_CREATE,
    ProjectPermission.TASK_UPDATE, */
  ]),
};

/**
 * Matriz compartida de roles que un actor puede gestionar (asignar o modificar) según su rol.
 * Si las reglas difieren a futuro (ej. un ADMIN puede asignar ADMIN pero no
 * cambiar el rol de otro ADMIN), dividir en ASSIGNABLE_ROLES y MODIFIABLE_ROLES.
 */
const MANAGEABLE_ROLES: Record<ProjectRole, ReadonlySet<ProjectRole>> = {
  [ProjectRole.OWNER]: new Set([ProjectRole.ADMIN, ProjectRole.MEMBER]),
  [ProjectRole.ADMIN]: new Set([ProjectRole.MEMBER]),
  [ProjectRole.MEMBER]: new Set(),
};

export class ProjectAccessPolicy {
  /** Evalúa si un rol posee un determinado permiso. */
  static can(role: ProjectRole | null, permission: ProjectPermission): boolean {
    if (!role) return false;
    return ROLE_PERMISSIONS[role].has(permission);
  }

  /**
   * ¿Puede el actor asignar el rol especificado?
   * @param actorRole Rol del usuario que ejecuta la acción
   * @param roleToAssign Rol que se desea asignar a otro miembro
   * @returns
   */
  static canAssignRole(
    actorRole: ProjectRole | null,
    roleToAssign: ProjectRole,
  ): boolean {
    if (!actorRole) return false;
    return MANAGEABLE_ROLES[actorRole].has(roleToAssign);
  }

  /**
   * ¿Tiene el actor autoridad sobre el miembro actual?
   * @param actorRole Rol del usuario que ejecuta la acción
   * @param currentTargetRole Rol que tiene actualmente el miembro sobre el que se desea actuar
   * @returns
   */
  static canModifyMember(
    actorRole: ProjectRole | null,
    currentTargetRole: ProjectRole,
  ): boolean {
    if (!actorRole) return false;
    return MANAGEABLE_ROLES[actorRole].has(currentTargetRole);
  }
}

