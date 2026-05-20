import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/user-role.enum';
import { apiResponse } from '../../common/responses/api-response';
import { Roles } from '../../decorators/roles.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { PermissionsGuard } from '../../guards/permissions.guard';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { SuppliersService } from './suppliers.service';

@ApiTags('suppliers')
@ApiBearerAuth()
@UseGuards(AuthGuard, PermissionsGuard)
@Roles(UserRole.ADMIN)
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  async create(@Body() payload: CreateSupplierDto) {
    return apiResponse('Supplier created successfully.', await this.suppliersService.create(payload));
  }

  @Get()
  async findAll() {
    return apiResponse('Suppliers loaded successfully.', await this.suppliersService.findAll());
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return apiResponse('Supplier loaded successfully.', await this.suppliersService.findById(id));
  }
}
