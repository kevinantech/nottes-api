export const ErrorCode = {
  // General
  UPDATE_PAYLOAD_EMPTY: 'UPDATE_PAYLOAD_EMPTY',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  UNEXPECTED_ERROR: 'UNEXPECTED_ERROR',
  EMPTY_UPDATE: 'empty_update',

  // Identity
  UNAUTHENTICATED: 'unauthenticated',
  INVALID_CREDENTIALS: 'invalid_credentials',
  EMAIL_ALREADY_REGISTERED: 'email_already_registered',
  USER_NOT_FOUND: 'user_not_found',

  // Project
  ACTIVE_PROJECT_LIMIT_REACHED: 'active_project_limit_reached',
  PROJECT_MEMBER_LIMIT_REACHED: 'project_member_limit_reached',
  MEMBER_CANNOT_BE_INVITED_TWICE: 'member_cannot_be_invited_twice',
  PROJECT_PERMISSION_DENIED: 'project_permission_denied',
  PROJECT_MUST_BE_ACTIVE: 'project_must_be_active',

  PROJECT_NOT_FOUND: 'project_not_found',
  PROJECT_MEMBER_NOT_FOUND: 'project_member_not_found',
  /* PROJECT_MEMBER_ALREADY_EXISTS: 'PROJECT_MEMBER_ALREADY_EXISTS', */

  /* // Task
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',
  TASK_ASSIGNEE_NOT_ALLOWED: 'TASK_ASSIGNEE_NOT_ALLOWED',
  TASK_ALREADY_CLOSED: 'TASK_ALREADY_CLOSED',
  TASK_ALREADY_OPEN: 'TASK_ALREADY_OPEN',
  TASK_STATUS_INVALID_TRANSTION: 'TASK_STATUS_INVALID_TRANSTION', */
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/* export const HttpStatusByErrorCode = {
  // General
  [ErrorCode.UPDATE_PAYLOAD_EMPTY]: 400,
  [ErrorCode.VALIDATION_FAILED]: 400,
  [ErrorCode.UNEXPECTED_ERROR]: 500,

  // Identity
  [ErrorCode.AUTH_FAILED]: 401,
  [ErrorCode.USER_ALREADY_EXISTS]: 409,
  [ErrorCode.USER_NOT_FOUND]: 404,

  // Project
  [ErrorCode.PROJECT_NOT_FOUND]: 404,
  [ErrorCode.PROJECT_PERMISSION_DENIED]: 403,
  [ErrorCode.PROJECT_MEMBER_NOT_FOUND]: 404,
  [ErrorCode.PROJECT_MEMBER_ALREADY_EXISTS]: 409,

  // Task
  [ErrorCode.TASK_NOT_FOUND]: 404,
  [ErrorCode.TASK_ASSIGNEE_NOT_ALLOWED]: 403,
  [ErrorCode.TASK_ALREADY_CLOSED]: 409,
  [ErrorCode.TASK_ALREADY_OPEN]: 409,
  [ErrorCode.TASK_STATUS_INVALID_TRANSTION]: 409,
} as const; */
