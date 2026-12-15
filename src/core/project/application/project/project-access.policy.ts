import { MemberRole } from '../../domain/member/member-role.enum';

export const ProjectPermission = {
  PROJECT_UPDATE: 'project:update',
  PROJECT_DELETE: 'project:delete',
  PROJECT_LEAVE: 'project:leave',
  TASK_CREATE: 'task:create',
  TASK_UPDATE: 'task:update',
  TASK_DELETE: 'task:delete',
  MEMBER_ADD: 'member:add',
  MEMBER_REMOVE: 'member:remove',
  MEMBER_UPDATE_ROLE: 'member:update_role',
} as const;

export type ProjectPermission =
  (typeof ProjectPermission)[keyof typeof ProjectPermission];

const ROLE_PERMISSIONS: Record<MemberRole, ReadonlySet<ProjectPermission>> = {
  [MemberRole.OWNER]: new Set([
    ProjectPermission.PROJECT_UPDATE,
    ProjectPermission.PROJECT_DELETE,
    ProjectPermission.TASK_CREATE,
    ProjectPermission.TASK_UPDATE,
    ProjectPermission.TASK_DELETE,
    ProjectPermission.MEMBER_ADD,
    ProjectPermission.MEMBER_REMOVE,
    ProjectPermission.MEMBER_UPDATE_ROLE,
  ]),
  [MemberRole.ADMIN]: new Set([
    ProjectPermission.PROJECT_LEAVE,
    ProjectPermission.TASK_CREATE,
    ProjectPermission.TASK_UPDATE,
    ProjectPermission.TASK_DELETE,
    ProjectPermission.MEMBER_ADD,
    ProjectPermission.MEMBER_REMOVE,
    ProjectPermission.MEMBER_UPDATE_ROLE,
  ]),
  [MemberRole.MEMBER]: new Set([
    ProjectPermission.PROJECT_LEAVE,
    ProjectPermission.TASK_CREATE,
    ProjectPermission.TASK_UPDATE,
  ]),
  [MemberRole.VIEWER]: new Set([ProjectPermission.PROJECT_LEAVE]),
};

/**
 * Matriz compartida de roles que un actor puede gestionar (asignar o modificar) según su rol.
 * Si las reglas difieren a futuro (ej. un ADMIN puede asignar ADMIN pero no
 * cambiar el rol de otro ADMIN), dividir en ASSIGNABLE_ROLES y MODIFIABLE_ROLES.
 */
const MANAGEABLE_ROLES: Record<MemberRole, ReadonlySet<MemberRole>> = {
  [MemberRole.OWNER]: new Set([
    MemberRole.ADMIN,
    MemberRole.MEMBER,
    MemberRole.VIEWER,
  ]),
  [MemberRole.ADMIN]: new Set([MemberRole.MEMBER, MemberRole.VIEWER]),
  [MemberRole.MEMBER]: new Set(),
  [MemberRole.VIEWER]: new Set(),
};

// Roles que pueden recibir la asignación de una tarea
const ASSIGNABLE_TASK_ROLES: ReadonlySet<MemberRole> = new Set([
  MemberRole.OWNER,
  MemberRole.ADMIN,
  MemberRole.MEMBER,
]);

export class ProjectAccessPolicy {
  /**
   * Evalúa si un rol posee un determinado permiso.
   */
  static can(role: MemberRole | null, permission: ProjectPermission): boolean {
    if (!role) return false;
    return ROLE_PERMISSIONS[role].has(permission);
  }

  /**
   * Evalúa si un rol puede recibir la asignación de una tarea.
   */
  static canBeAssignedTask(role: MemberRole | null): boolean {
    if (!role) return false;
    return ASSIGNABLE_TASK_ROLES.has(role);
  }

  /**
   * ¿Puede el actor asignar el rol especificado?
   * @param actorRole Rol del usuario que ejecuta la acción
   * @param roleToAssign Rol que se desea asignar a otro miembro
   * @returns
   */
  static canAssignRole(
    actorRole: MemberRole | null,
    roleToAssign: MemberRole,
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
    actorRole: MemberRole | null,
    currentTargetRole: MemberRole,
  ): boolean {
    if (!actorRole) return false;
    return MANAGEABLE_ROLES[actorRole].has(currentTargetRole);
  }
}

