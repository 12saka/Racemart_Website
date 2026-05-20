import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyAccessToken } from '../utils/token.util';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const header = request.headers.authorization || '';
    const [, token] = header.split(' ');

    if (!token) throw new UnauthorizedException('Missing bearer token.');

    const payload = verifyAccessToken(token, this.configService.get<string>('jwt.secret'));
    if (!payload) throw new UnauthorizedException('Invalid or expired token.');

    request.user = {
      id: payload.id,
      email: payload.email,
      fullName: payload.fullName,
      role: payload.role,
    };
    return true;
  }
}
