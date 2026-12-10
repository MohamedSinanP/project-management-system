import mongoose, { Types } from "mongoose";

import { Project } from "../../models/project.model";
import { ProjectMember } from "../../models/project-memeber.model";
import { ProjectUpdate } from "../../models/project-update.model";
import { User } from "../../models/user.model";

import {
  CreateProjectInput,
  CreateProjectUpdateInput,
  GetMyProjectsQuery,
  UpdateProjectInput,
  // CreateProjectUpdateInput,
} from "./project.validation";

import { ProjectRole } from "../../types/project-member.types";
import { HTTP_STATUS, ProjectPriority, ProjectStatus } from "../../config/constant";
import { createError } from "../../utils/app-error";

// Check whether user has an active membership
const getActiveMembership = async (
  publicId: string,
  userId: string
) => {
  const project = await Project.findOne({ publicId });

  if (!project) {
    throw createError("Project not found", HTTP_STATUS.NOT_FOUND);
  }

  const membership = await ProjectMember.findOne({
    projectId: project._id,
    userId,
  });

  if (!membership) {
    throw createError(
      "You do not have access to this project",
      HTTP_STATUS.FORBIDDEN
    );
  }

  return { project, membership };
};

const validateAssignedUsers = async (
  userIds: string[],
  session: mongoose.ClientSession
) => {
  const uniqueIds = [...new Set(userIds)];

  if (uniqueIds.length !== userIds.length) {
    throw createError(
      "Duplicate user assignments are not allowed",
      HTTP_STATUS.BAD_REQUEST
    );
  }

  if (uniqueIds.length === 0) {
    return;
  }

  const users = await User.find({
    _id: { $in: uniqueIds },
    isActive: true,
  })
    .select("_id")
    .session(session);

  if (users.length !== uniqueIds.length) {
    throw createError(
      "One or more selected users do not exist or are inactive",
      400
    );
  }
};

// Check whether user has a permitted role
const checkRole = (
  role: ProjectRole,
  allowedRoles: ProjectRole[]
): void => {
  if (!allowedRoles.includes(role)) {
    throw createError("You are not authorized to perform this operation", 403);
  }
};

// CREATE PROJECT
export const createProject = async (
  userId: string,
  data: CreateProjectInput
) => {
  const session = await mongoose.startSession();

  let createdProject = null;

  try {
    await session.withTransaction(async () => {
      const { ownerId, memberIds, ...projectData } = data;

      // Owner and contributors must be valid active users
      const assignedUserIds = [ownerId, ...memberIds];

      await validateAssignedUsers(assignedUserIds, session);

      // Create project
      const [project] = await Project.create(
        [
          {
            ...projectData,
            createdBy: new Types.ObjectId(userId),
          },
        ],
        { session }
      );

      // Create owner and contributor memberships
      const memberships = [
        {
          projectId: project._id,
          userId: new Types.ObjectId(ownerId),
          role: "owner" as const,
        },

        ...memberIds.map((memberId) => ({
          projectId: project._id,
          userId: new Types.ObjectId(memberId),
          role: "member" as const,
        })),
      ];

      await ProjectMember.insertMany(memberships, {
        session,
      });

      createdProject = project;
    });

    if (!createdProject) {
      throw createError("Failed to create project", HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }

    return createdProject;
  } finally {
    await session.endSession();
  }
};

// GET ALL PROJECTS OF LOGGED-IN USER
export const getMyProjects = async (
  userId: string,
  query: GetMyProjectsQuery
) => {
  const { page, limit, search, status, priority } = query;

  // 1. Get projects accessible to the logged-in user
  const memberships = await ProjectMember.find({
    userId,
  }).select("projectId role");

  const projectIds = memberships.map(
    (membership) => membership.projectId
  );

  // 2. Return an empty result if the user has no projects
  if (projectIds.length === 0) {
    return {
      projects: [],
      pagination: {
        currentPage: page,
        limit,
        totalProjects: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
      stats: {
        totalProjects: 0,
        activeProjects: 0,
        completedProjects: 0,
        pendingProjects: 0,
      },
    };
  }

  // 3. Build MongoDB filters
  const filters: {
    _id: { $in: typeof projectIds };
    name?: {
      $regex: string;
      $options: "i";
    };
    status?: ProjectStatus;
    priority?: ProjectPriority;
  } = {
    _id: { $in: projectIds },
  };

  if (search) {
    filters.name = {
      $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  }

  if (status) {
    filters.status = status;
  }

  if (priority) {
    filters.priority = priority;
  }

  // 4. Calculate pagination values
  const skip = (page - 1) * limit;

  const baseFilter = {
    _id: { $in: projectIds },
  };
  // 6. Fetch projects, count filtered projects and calculate stats
  const [projects, totalProjects, statsResult] = await Promise.all([
    Project.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Project.countDocuments(filters),

    Project.aggregate([
      {
        $match: baseFilter,
      },
      {
        $group: {
          _id: null,
          totalProjects: { $sum: 1 },
          activeProjects: {
            $sum: {
              $cond: [{ $eq: ["$status", "active"] }, 1, 0],
            },
          },
          completedProjects: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
            },
          },
          pendingProjects: {
            $sum: {
              $cond: [
                { $in: ["$status", ["planning", "on_hold"]] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalProjects: 1,
          activeProjects: 1,
          completedProjects: 1,
          pendingProjects: 1,
        },
      },
    ]),
  ]);

  // Fetch owner memberships for the projects on this page
  const owners = await ProjectMember.find({
    projectId: { $in: projects.map((project) => project._id) },
    role: "owner",
  })
    .select("projectId userId")
    .lean();

  // Map owner IDs to projects
  const ownerMap = new Map(
    owners.map((owner) => [
      owner.projectId.toString(),
      owner.userId.toString(),
    ])
  );

  // Include ownerId in every project
  const projectsWithOwner = projects.map((project) => ({
    ...project,
    ownerId: ownerMap.get(project._id.toString()) ?? null,
  }));

  const totalPages = Math.ceil(totalProjects / limit);

  return {
    projects: projectsWithOwner,
    pagination: {
      currentPage: page,
      limit,
      totalProjects,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    stats: statsResult[0] ?? {
      totalProjects: 0,
      activeProjects: 0,
      completedProjects: 0,
      pendingProjects: 0,
    },
  };
};

// GET PROJECT BY PUBLIC ID
export const getProjectById = async (
  publicId: string,
  userId: string
) => {
  const { project, membership } = await getActiveMembership(
    publicId,
    userId
  );

  const members = await ProjectMember.find({
    projectId: project._id,
  })
    .populate({
      path: "userId",
      select: "name email",
    })
    .lean();

  const owner = members.find(
    (member) => member.role === "owner"
  );

  const contributors = members.filter(
    (member) => member.role === "member"
  );

  return {
    ...project.toObject(),

    owner: owner?.userId ?? null,

    members: contributors.map((member) => member.userId),

    currentUserRole: membership.role,
  };
};

// UPDATE PROJECT
export const updateProject = async (
  publicId: string,
  userId: string,
  data: UpdateProjectInput
) => {
  const session = await mongoose.startSession();

  let updatedProject = null;

  try {
    await session.withTransaction(async () => {
      const project = await Project.findOne({
        publicId,
      }).session(session);

      if (!project) {
        throw createError("Project not found", HTTP_STATUS.NOT_FOUND);
      }

      // Only the current owner can update the project
      const currentMembership = await ProjectMember.findOne({
        projectId: project._id,
        userId,
      }).session(session);

      if (!currentMembership) {
        throw createError(
          "You do not have access to this project",
          HTTP_STATUS.FORBIDDEN
        );
      }

      checkRole(currentMembership.role, ["owner"]);

      const {
        ownerId,
        memberIds,
        ...projectData
      } = data;

      // Validate dates
      const updatedStartDate =
        projectData.startDate ?? project.startDate;

      const updatedDueDate =
        projectData.dueDate ?? project.dueDate;

      if (updatedDueDate < updatedStartDate) {
        throw createError(
          "Due date cannot be before start date",
          HTTP_STATUS.BAD_REQUEST
        );
      }

      // Update basic project information
      Object.assign(project, projectData);

      await project.save({ session });

      // Update assignments only if owner or members were supplied
      if (
        ownerId !== undefined ||
        memberIds !== undefined
      ) {
        const currentOwner = await ProjectMember.findOne({
          projectId: project._id,
          role: "owner",
        }).session(session);

        if (!currentOwner) {
          throw createError(
            "Project owner not found",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
          );
        }

        const newOwnerId =
          ownerId ?? currentOwner.userId.toString();

        let newMemberIds: string[];

        if (memberIds !== undefined) {
          // Use the explicitly submitted contributor list
          newMemberIds = memberIds;
        } else {
          // Preserve existing contributors
          const existingMembers = await ProjectMember.find({
            projectId: project._id,
            role: "member",
          }).session(session);

          newMemberIds = existingMembers.map(
            (member) => member.userId.toString()
          );

          // A new owner cannot remain a contributor
          newMemberIds = newMemberIds.filter(
            (id) => id !== newOwnerId
          );
        }

        // Ensure owner and contributors are unique
        if (newMemberIds.includes(newOwnerId)) {
          throw createError(
            "Project owner cannot also be a contributor",
            HTTP_STATUS.BAD_REQUEST
          );
        }

        await validateAssignedUsers(
          [newOwnerId, ...newMemberIds],
          session
        );

        // Replace the complete assignment list
        await ProjectMember.deleteMany({
          projectId: project._id,
        }).session(session);

        const memberships = [
          {
            projectId: project._id,
            userId: new Types.ObjectId(newOwnerId),
            role: "owner" as const,
          },

          ...newMemberIds.map((memberId) => ({
            projectId: project._id,
            userId: new Types.ObjectId(memberId),
            role: "member" as const,
          })),
        ];

        await ProjectMember.insertMany(memberships, {
          session,
        });
      }

      updatedProject = project;
    });

    if (!updatedProject) {
      throw createError("Failed to update project", HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }

    return updatedProject;
  } finally {
    await session.endSession();
  }
};

// DELETE PROJECT
export const deleteProject = async (
  publicId: string,
  userId: string
) => {
  const { project, membership } = await getActiveMembership(
    publicId,
    userId
  );

  checkRole(membership.role, ["owner"]);

  await Promise.all([
    ProjectMember.deleteMany({ projectId: project._id }),
    ProjectUpdate.deleteMany({ projectId: project._id }),
  ]);

  await project.deleteOne();

  return { message: "Project deleted successfully" };
};

// CREATE PROJECT UPDATE
export const createProjectUpdate = async (
  publicId: string,
  userId: string,
  data: CreateProjectUpdateInput
) => {
  const session = await mongoose.startSession();

  let createdUpdate = null;

  try {
    await session.withTransaction(async () => {
      // Find project inside the transaction
      const project = await Project.findOne({ publicId }).session(session);

      if (!project) {
        throw createError("Project not found", HTTP_STATUS.NOT_FOUND);
      }

      // Check whether the user is an active project member
      const membership = await ProjectMember.findOne({
        projectId: project._id,
        userId,
      }).session(session);

      if (!membership) {
        throw createError(
          "You do not have access to this project",
          HTTP_STATUS.FORBIDDEN
        );
      }

      let previousStatus = null;
      let newStatus = null;

      // If the request includes a status change
      if (data.newStatus !== undefined) {
        // Only the owner can complete or cancel a project.
        if (
          (data.newStatus === "completed" ||
            data.newStatus === "cancelled") &&
          membership.role !== "owner"
        ) {
          throw createError(
            "Only the project owner can complete or cancel a project",
            HTTP_STATUS.FORBIDDEN
          );
        }

        if (data.newStatus === project.status) {
          throw createError(
            "New status must be different from the current status",
            HTTP_STATUS.BAD_REQUEST
          );
        }

        // Capture the old and new status
        previousStatus = project.status;
        newStatus = data.newStatus;

        // Update the actual project status
        project.status = data.newStatus;

        await project.save({ session });
      }

      // Create activity record
      const [update] = await ProjectUpdate.create(
        [
          {
            projectId: project._id,
            userId: new Types.ObjectId(userId),
            previousStatus,
            newStatus,
            description: data.description ?? null,
          },
        ],
        { session }
      );

      createdUpdate = update;
    });

    if (!createdUpdate) {
      throw createError("Failed to create project update", 500);
    }

    return createdUpdate;
  } finally {
    await session.endSession();
  }
};

// GET PROJECT UPDATES
export const getProjectUpdates = async (
  publicId: string,
  userId: string,
  page: number,
  limit: number
) => {
  // Reuse your existing membership helper
  const { project } = await getActiveMembership(publicId, userId);

  const skip = (page - 1) * limit;

  const [updates, total] = await Promise.all([
    ProjectUpdate.find({ projectId: project._id })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    ProjectUpdate.countDocuments({
      projectId: project._id,
    }),
  ]);

  return {
    updates,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};