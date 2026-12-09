import axiosInstance from "./axios";

import type {
  ApiResponse,
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
  CreateProjectUpdateRequest,
  ProjectUpdate,
  ProjectUpdatesResponse,
  ProjectDetails,
  ProjectQueryParams,
  ProjectPagination,
  ProjectStats,
} from "../types/types";

// GET ALL PROJECTS
export const getMyProjectsApi = async (
  params: ProjectQueryParams
): Promise<{
  projects: Project[];
  pagination: ProjectPagination;
  stats: ProjectStats;
}> => {
  const { data } = await axiosInstance.get<ApiResponse<Project[]>>(
    "/projects",
    { params }
  );

  if (!data.pagination || !data.stats) {
    throw new Error("Project metadata is missing.");
  }

  return {
    projects: data.data,
    pagination: data.pagination,
    stats: data.stats,
  };
};

// GET PROJECT BY PUBLIC ID
export const getProjectByIdApi = async (
  publicId: string
): Promise<ProjectDetails> => {
  const { data } = await axiosInstance.get<ApiResponse<ProjectDetails>>(
    `/projects/${publicId}`
  );

  return data.data;
};

// CREATE PROJECT
export const createProjectApi = async (
  projectData: CreateProjectRequest
): Promise<Project> => {
  const { data } = await axiosInstance.post<ApiResponse<Project>>(
    "/projects",
    projectData
  );

  return data.data;
};

// UPDATE PROJECT
export const updateProjectApi = async (
  publicId: string,
  projectData: UpdateProjectRequest
): Promise<Project> => {
  const { data } = await axiosInstance.patch<ApiResponse<Project>>(
    `/projects/${publicId}`,
    projectData
  );

  return data.data;
};

// DELETE PROJECT
export const deleteProjectApi = async (
  publicId: string
): Promise<string> => {
  const { data } = await axiosInstance.delete<ApiResponse<null>>(
    `/projects/${publicId}`
  );

  return data.message;
};

// CREATE PROJECT UPDATE / ACTIVITY
export const createProjectUpdateApi = async (
  publicId: string,
  updateData: CreateProjectUpdateRequest
): Promise<ProjectUpdate> => {
  const { data } = await axiosInstance.post<ApiResponse<ProjectUpdate>>(
    `/projects/${publicId}/updates`,
    updateData
  );

  return data.data;
};

// GET PROJECT UPDATES / ACTIVITY HISTORY
export const getProjectUpdatesApi = async (
  publicId: string,
  page: number = 1,
  limit: number = 10
): Promise<ProjectUpdatesResponse> => {
  const { data } = await axiosInstance.get<
    ApiResponse<ProjectUpdatesResponse>
  >(`/projects/${publicId}/updates`, {
    params: { page, limit },
  });

  return data.data;
};