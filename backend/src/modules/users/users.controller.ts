import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/user-role.enum';
import { apiResponse } from '../../common/responses/api-response';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { Roles } from '../../decorators/roles.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { PermissionsGuard } from '../../guards/permissions.guard';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AuthGuard, PermissionsGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@CurrentUser() user: RequestUser) {
    return apiResponse('Current user loaded.', await this.usersService.findById(user.id));
  }

  @Get()
  @Roles(UserRole.ADMIN)
  async findAll() {
    return apiResponse('Users loaded.', await this.usersService.findAll());
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async create(@Body() payload: CreateUserDto) {
    return apiResponse('User created successfully.', await this.usersService.create(payload));
  }
}
