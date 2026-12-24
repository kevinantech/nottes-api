export const ProjectPermission = {
  PROJECT_UPDATE: 'project:update',
  PROJECT_ARCHIVE: 'project.archive',
  /* PROJECT_LEAVE: 'project:leave', */
  /* TASK_CREATE: 'task:create', */
  /* TASK_UPDATE: 'task:update', */
  /* TASK_DELETE: 'task:delete', */
  /* MEMBER_ADD: 'member:add', */
  /* MEMBER_REMOVE: 'member:remove', */
  /* MEMBER_UPDATE_ROLE: 'member:update_role', */
} as const;

export type ProjectPermission =
  (typeof ProjectPermission)[keyof typeof ProjectPermission];
