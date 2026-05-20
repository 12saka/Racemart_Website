import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { apiResponse } from '../../common/responses/api-response';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  async register(@Body() payload: RegisterDto) {
    return apiResponse('Account created.', await this.authService.register(payload));
  }

  @Post('login')
  async login(@Body() payload: LoginDto) {
    return apiResponse('Logged in successfully.', await this.authService.login(payload));
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user) {
    return apiResponse('Current user loaded.', await this.usersService.findById(user.id));
  }
}
