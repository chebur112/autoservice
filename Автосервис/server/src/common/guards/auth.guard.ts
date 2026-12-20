import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../models';
import { AuthRequest, AuthUser, JwtPayload } from '../types/auth-user';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    request.user = await this.readUser(request);
    if (!request.user) {
      throw new UnauthorizedException('Требуется авторизация: токен отсутствует, недействителен или истёк');
    }
    return true;
  }

  protected async readUser(request: AuthRequest): Promise<AuthUser | undefined> {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      return undefined;
    }
    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      return undefined;
    }
    const user = await User.findByPk(payload.sub);
    return user && user.token_version === payload.ver ? { id: user.id, role: user.role } : undefined;
  }
}
