import { Role } from '../enums/role.enum';
import { AuthUser } from '../types/auth-user';

export function isStaff(user: AuthUser) {
  return user.role === Role.RECEPTIONIST || user.role === Role.ADMIN;
}
