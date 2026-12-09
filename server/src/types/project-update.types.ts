import { Types } from "mongoose";
import { ProjectStatus } from "../config/constant";

export interface IProjectUpdate {
  projectId: Types.ObjectId;
  userId: Types.ObjectId;
  previousStatus?: ProjectStatus | null;
  newStatus?: ProjectStatus | null;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}