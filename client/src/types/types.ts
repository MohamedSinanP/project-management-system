
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

export interface UsersResponse {
  success: boolean;
  message: string;
  data: {
    users: AuthUser[];
  };
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

export const PROJECT_STATUSES = [
  "planning",
  "active",
  "on_hold",
  "completed",
  "cancelled",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_PRIORITIES = [
  "low",
  "medium",
  "high",
  "urgent",
] as const;

export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];

export interface Project {
  publicId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string;
  dueDate: string;
  membersCount?: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;

  // Assignment information returned by the backend
  ownerId: string | null;
  memberIds: string[];
}

export interface ProjectFormData {
  name: string;
  description: string;
  priority: ProjectPriority;
  startDate: string;
  dueDate: string;
}

export interface CreateProjectRequest extends ProjectFormData {
  ownerId: string;
  memberIds: string[];
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  priority?: ProjectPriority;
  startDate?: string;
  dueDate?: string;
  ownerId?: string;
  memberIds?: string[];
}

// Generic API response
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: ProjectPagination;
  stats?: ProjectStats;
}

// Project activity request
export interface CreateProjectUpdateRequest {
  newStatus?: ProjectStatus;
  description?: string;
}

// Project activity response
export interface ProjectUpdate {
  _id: string;
  projectId: string;
  userId: {
    _id: string;
    name: string;
  };
  previousStatus: ProjectStatus | null;
  newStatus: ProjectStatus | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

// Pagination
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Project activity API response data
export interface ProjectUpdatesResponse {
  updates: ProjectUpdate[];
  pagination: Pagination;
}

export interface ProjectParticipant {
  _id: string;
  name: string;
  email: string;
}

export interface ProjectDetails extends Project {
  owner: ProjectParticipant;
  members: ProjectParticipant[];
  currentUserRole: "owner" | "member";
}

export type ProjectRole = "owner" | "member";

export interface ProjectQueryParams {
  page: number;
  limit: number;
  search?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
}

export interface ProjectPagination {
  currentPage: number;
  limit: number;
  totalProjects: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pendingProjects: number;
}