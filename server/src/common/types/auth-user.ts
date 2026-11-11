import { Request } from 'express';
import { Role } from '../enums/role.enum';

export interface AuthUser {
  id: number;
  role: Role;
}

export interface JwtPayload {
  sub: number;
  ver: number;
}

export type AuthRequest = Request & { user?: AuthUser };
