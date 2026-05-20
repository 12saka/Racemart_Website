import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/user-role.enum';
import { apiResponse } from '../../common/responses/api-response';
import { Roles } from '../../decorators/roles.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { PermissionsGuard } from '../../guards/permissions.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async findAll(@Query('search') search?: string, @Query('category') category?: string) {
    return apiResponse('Products loaded.', await this.productsService.findAll({ search, category }));
  }

  @Get('categories')
  async getCategories() {
    return apiResponse('Categories loaded.', await this.productsService.getCategories());
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return apiResponse('Product loaded.', await this.productsService.findById(id));
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.VENDOR)
  async create(@Body() payload: CreateProductDto) {
    return apiResponse('Product created.', await this.productsService.create(payload));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.VENDOR)
  async update(@Param('id') id: string, @Body() payload: UpdateProductDto) {
    return apiResponse('Product updated.', await this.productsService.update(id, payload));
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.VENDOR)
  async remove(@Param('id') id: string) {
    return apiResponse('Product removed.', await this.productsService.remove(id));
  }
}
