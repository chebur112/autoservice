import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthRequest } from '../types/auth-user';
import { AuthGuard } from './auth.guard';

@Injectable()
export class OptionalAuthGuard extends AuthGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    request.user = await this.readUser(request);
    return true;
  }
}
