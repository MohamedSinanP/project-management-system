export const PROJECT_STATUSES = [
  "planning",
  "active",
  "on_hold",
  "completed",
  "cancelled",
] as const;

export type ProjectStatus =
  (typeof PROJECT_STATUSES)[number];


export const PROJECT_PRIORITIES = [
  "low",
  "medium",
  "high",
  "urgent",
] as const;

export type ProjectPriority =
  (typeof PROJECT_PRIORITIES)[number];

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,

  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,

  INTERNAL_SERVER_ERROR: 500,
} as const;