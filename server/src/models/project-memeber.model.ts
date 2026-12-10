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

projectMemberSchema.index({
  userId: 1,
  projectId: 1,
  role: 1,
});

// Ensure a user can have only one membership per project
projectMemberSchema.index(
  {
    projectId: 1,
    userId: 1,
  },
  {
    unique: true,
  }
);

projectMemberSchema.index({
  projectId: 1,
  role: 1,
  userId: 1,
});

export const ProjectMember = model<IProjectMember>(
  "ProjectMember",
  projectMemberSchema
);