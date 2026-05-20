import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { apiResponse } from '../../common/responses/api-response';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';

@ApiTags('cart')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@CurrentUser() user: RequestUser) {
    return apiResponse('Cart loaded.', await this.cartService.getCart(user.id));
  }

  @Post('items')
  async addItem(@CurrentUser() user: RequestUser, @Body() payload: AddCartItemDto) {
    return apiResponse('Item added to cart.', await this.cartService.addItem(user.id, payload));
  }

  @Patch('items/:productId')
  async updateItem(
    @CurrentUser() user: RequestUser,
    @Param('productId') productId: string,
    @Body('quantity') quantity: number,
  ) {
    return apiResponse('Cart item updated.', await this.cartService.updateItem(user.id, productId, Number(quantity)));
  }

  @Delete('items/:productId')
  async removeItem(@CurrentUser() user: RequestUser, @Param('productId') productId: string) {
    return apiResponse('Cart item removed.', await this.cartService.removeItem(user.id, productId));
  }

  @Delete()
  async clearCart(@CurrentUser() user: RequestUser) {
    return apiResponse('Cart cleared.', await this.cartService.clearCart(user.id));
  }
}
