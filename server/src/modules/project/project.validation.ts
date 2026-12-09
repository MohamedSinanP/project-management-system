import { z } from "zod";

import {
  PROJECT_STATUSES,
  PROJECT_PRIORITIES,
} from "../../config/constant";

const userIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID");

const memberIdsSchema = z
  .array(userIdSchema)
  .max(100, "Maximum 100 contributors allowed")
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Duplicate contributors are not allowed"
  );

export const getMyProjectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: z.enum(PROJECT_STATUSES).optional(),

  priority: z.enum(PROJECT_PRIORITIES).optional(),
});

export type GetMyProjectsQuery = z.infer<
  typeof getMyProjectsQuerySchema
>;

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(3).max(100),

    description: z.string().trim().min(1),

    status: z.enum(PROJECT_STATUSES).optional(),

    priority: z.enum(PROJECT_PRIORITIES).optional(),

    startDate: z.coerce.date(),

    dueDate: z.coerce.date(),

    ownerId: userIdSchema,

    memberIds: memberIdsSchema.default([]),
  })
  .refine(
    (data) => data.dueDate >= data.startDate,
    {
      message: "Due date cannot be before start date",
      path: ["dueDate"],
    }
  )
  .refine(
    (data) => !data.memberIds.includes(data.ownerId),
    {
      message: "Project owner cannot also be a contributor",
      path: ["memberIds"],
    }
  );

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(3).max(100).optional(),

    description: z.string().trim().min(1).optional(),

    status: z.enum(PROJECT_STATUSES).optional(),

    priority: z.enum(PROJECT_PRIORITIES).optional(),

    startDate: z.coerce.date().optional(),

    dueDate: z.coerce.date().optional(),

    ownerId: userIdSchema.optional(),

    memberIds: memberIdsSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  )
  .refine(
    (data) =>
      !data.ownerId ||
      !data.memberIds ||
      !data.memberIds.includes(data.ownerId),
    {
      message: "Project owner cannot also be a contributor",
      path: ["memberIds"],
    }
  );

export const createProjectUpdateSchema = z
  .object({
    description: z.string().trim().min(1).optional(),
    newStatus: z.enum(PROJECT_STATUSES).optional(),
  })
  .refine(
    (data) =>
      data.description !== undefined ||
      data.newStatus !== undefined,
    {
      message: "Provide a description or a new status",
    }
  );

export const projectUpdateQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const projectParamsSchema = z.object({
  publicId: z.string().uuid("Invalid project ID"),
});

export type CreateProjectInput = z.infer<
  typeof createProjectSchema
>;

export type UpdateProjectInput = z.infer<
  typeof updateProjectSchema
>;

export type CreateProjectUpdateInput = z.infer<
  typeof createProjectUpdateSchema
>;

export type ProjectUpdateQuery = z.infer<
  typeof projectUpdateQuerySchema
>;