import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/user-role.enum';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { apiResponse } from '../../common/responses/api-response';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { Roles } from '../../decorators/roles.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { PermissionsGuard } from '../../guards/permissions.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('mine')
  async mine(@CurrentUser() user: RequestUser) {
    return apiResponse('Orders loaded.', await this.ordersService.findAll(user.id));
  }

  @Get('all')
  @UseGuards(PermissionsGuard)
  @Roles(UserRole.ADMIN)
  async findAllAdmin() {
    return apiResponse('Orders loaded.', await this.ordersService.findAll());
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Roles(UserRole.ADMIN)
  async findById(@Param('id') id: string) {
    return apiResponse('Order loaded.', await this.ordersService.findById(id));
  }

  @Patch(':id/status')
  @UseGuards(PermissionsGuard)
  @Roles(UserRole.ADMIN)
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return apiResponse('Order status updated.', await this.ordersService.updateStatus(id, status));
  }

  @Get()
  @UseGuards(PermissionsGuard)
  @Roles(UserRole.ADMIN)
  async findAll() {
    return apiResponse('Orders loaded.', await this.ordersService.findAll());
  }

  @Post()
  async create(@CurrentUser() user: RequestUser, @Body() payload: CreateOrderDto) {
    return apiResponse('Order created.', await this.ordersService.create(user.id, payload));
  }

  @Post('admin')
  @UseGuards(PermissionsGuard)
  @Roles(UserRole.ADMIN)
  async createAdmin(@Body() payload: any) {
    return apiResponse('Order created.', await this.ordersService.createAdmin(payload));
  }
}
