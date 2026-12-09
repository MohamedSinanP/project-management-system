import { Types } from "mongoose";

export type ProjectRole = "owner" | "member";

export interface IProjectMember {
  projectId: Types.ObjectId;
  userId: Types.ObjectId;
  role: ProjectRole;
  createdAt: Date;
  updatedAt: Date;
}