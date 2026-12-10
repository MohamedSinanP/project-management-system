import { Request, Response, NextFunction } from "express";

import * as ProjectService from "./project.service";

import {
  createProjectSchema,
  updateProjectSchema,
  projectParamsSchema,
  createProjectUpdateSchema,
  projectUpdateQuerySchema,
  getMyProjectsQuerySchema,
} from "./project.validation";
import { HTTP_STATUS } from "../../config/constant";


// CREATE PROJECT
export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validation = createProjectSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const project = await ProjectService.createProject(
      req.user!._id,
      validation.data
    );

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// GET MY PROJECTS
export const getMyProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = getMyProjectsQuerySchema.parse(req.query);

    const result = await ProjectService.getMyProjects(
      req.user!._id,
      query
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.projects,
      pagination: result.pagination,
      stats: result.stats
    });
  } catch (error) {
    next(error);
  }
};

// GET PROJECT DETAILS
export const getProjectById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const params = projectParamsSchema.safeParse(req.params);

    if (!params.success) {
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    const project = await ProjectService.getProjectById(
      params.data.publicId,
      req.user!._id
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PROJECT
export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const params = projectParamsSchema.safeParse(req.params);
    const validation = updateProjectSchema.safeParse(req.body);

    if (!params.success || !validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.success
          ? undefined
          : validation.error.flatten().fieldErrors,
      });
      return;
    }

    const project = await ProjectService.updateProject(
      params.data.publicId,
      req.user!._id,
      validation.data
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE PROJECT
export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const params = projectParamsSchema.safeParse(req.params);

    if (!params.success) {
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    const result = await ProjectService.deleteProject(
      params.data.publicId,
      req.user!._id
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE PROJECT UPDATE
export const createProjectUpdate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const params = projectParamsSchema.safeParse(req.params);
    const validation = createProjectUpdateSchema.safeParse(req.body);

    if (!params.success || !validation.success) {
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        errors: {
          ...(!params.success
            ? params.error.flatten().fieldErrors
            : {}),
          ...(!validation.success
            ? validation.error.flatten().fieldErrors
            : {}),
        },
      });
      return;
    }

    const update = await ProjectService.createProjectUpdate(
      params.data.publicId,
      req.user!._id,
      validation.data
    );

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: "Project update created successfully",
      data: update,
    });
  } catch (error) {
    next(error);
  }
};

// GET PROJECT UPDATES
export const getProjectUpdates = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const params = projectParamsSchema.safeParse(req.params);
    const query = projectUpdateQuerySchema.safeParse(req.query);

    if (!params.success || !query.success) {
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        errors: {
          ...(!params.success
            ? params.error.flatten().fieldErrors
            : {}),
          ...(!query.success
            ? query.error.flatten().fieldErrors
            : {}),
        },
      });
      return;
    }

    const result = await ProjectService.getProjectUpdates(
      params.data.publicId,
      req.user!._id,
      query.data.page,
      query.data.limit
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Project updates retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};