import { Schema, model } from "mongoose";

import { IProjectMember } from "../types/project-member.types";

const projectMemberSchema = new Schema<IProjectMember>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: ["owner", "member"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// A user can only have one membership per project
projectMemberSchema.index(
  { projectId: 1, userId: 1 },
  { unique: true }
);

// Find all projects belonging to a user
projectMemberSchema.index({ userId: 1 });

// Find all members of a project
projectMemberSchema.index({ projectId: 1, role: 1 });

export const ProjectMember = model<IProjectMember>(
  "ProjectMember",
  projectMemberSchema
);