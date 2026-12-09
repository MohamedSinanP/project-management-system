import { Schema, model } from "mongoose";

import { IProjectUpdate } from "../types/project-update.types";
import { PROJECT_STATUSES } from "../config/constant";

const projectUpdateSchema = new Schema<IProjectUpdate>(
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

    previousStatus: {
      type: String,
      enum: PROJECT_STATUSES,
      default: null,
    },

    newStatus: {
      type: String,
      enum: PROJECT_STATUSES,
      default: null,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },
  },
  { timestamps: true }
);

projectUpdateSchema.index({
  projectId: 1,
  createdAt: -1,
});

projectUpdateSchema.index({
  userId: 1,
  createdAt: -1,
});

export const ProjectUpdate = model<IProjectUpdate>(
  "ProjectUpdate",
  projectUpdateSchema
);