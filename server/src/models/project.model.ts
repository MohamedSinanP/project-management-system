
import { randomUUID } from "crypto";
import { Schema, model } from "mongoose";
import { IProject } from "../types/project.types";
import { PROJECT_PRIORITIES, PROJECT_STATUSES } from "../config/constant";

const projectSchema = new Schema<IProject>(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: () => randomUUID(),
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: "planning",
    },

    priority: {
      type: String,
      enum: PROJECT_PRIORITIES,
      default: "medium",
    },

    startDate: {
      type: Date,
      required: true,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({ createdBy: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ createdAt: -1 });

export const Project = model<IProject>(
  "Project",
  projectSchema
);
