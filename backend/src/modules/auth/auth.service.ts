import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { createAccessToken } from '../../utils/token.util';
import { verifyPassword } from '../../utils/password.util';
import { UsersRepository } from '../users/users.repository';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly configService: ConfigService,
  ) {}

  async register(payload: RegisterDto) {
    const user = await this.usersRepository.create(payload);
    return this.createSession(user);
  }

  async login(payload: LoginDto) {
    const user = await this.usersRepository.findPrivateByEmail(payload.email);
    if (!user || !verifyPassword(payload.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.createSession(this.usersRepository.toPublicUser(user));
  }

  createSession(user: RequestUser) {
    const tokenUser: RequestUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
    const token = createAccessToken(tokenUser, this.configService.get<string>('jwt.secret'));
    return { user, token };
  }
}
