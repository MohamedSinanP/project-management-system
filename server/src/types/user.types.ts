
export interface IUser {
  name: string;
  email: string;
  password: string;
  isActive: boolean;
  refreshTokenHash?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
