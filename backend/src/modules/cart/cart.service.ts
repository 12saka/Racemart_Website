import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { ProductsService } from '../products/products.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    private readonly database: DatabaseService,
    private readonly productsService: ProductsService,
  ) {}

  async getCart(userId: string) {
    const result = await this.database.query(
      `SELECT ci.quantity, p.*
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = $1
       ORDER BY ci.created_at DESC`,
      [userId],
    );

    const hydratedItems = result.rows.map((row) => {
      const product = {
        id: row.id,
        name: row.name,
        slug: row.slug,
        category: row.category,
        brand: row.brand,
        price: Number(row.price),
        oldPrice: row.old_price ? Number(row.old_price) : undefined,
        stock: row.stock,
        rating: Number(row.rating),
        reviews: row.reviews,
        badge: row.badge,
        image: row.image,
        description: row.description,
        isActive: row.is_active,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString(),
      };

      return {
        product,
        quantity: row.quantity,
        lineTotal: product.price * row.quantity,
      };
    });

    const subtotal = hydratedItems.reduce((total, item) => total + item.lineTotal, 0);
    const delivery = subtotal > 10000 || subtotal === 0 ? 0 : 350;
    const serviceFee = subtotal > 0 ? 99 : 0;

    return {
      items: hydratedItems,
      totals: {
        subtotal,
        delivery,
        serviceFee,
        total: subtotal + delivery + serviceFee,
        count: hydratedItems.reduce((total, item) => total + item.quantity, 0),
      },
    };
  }

  async addItem(userId: string, payload: AddCartItemDto) {
    await this.productsService.findById(payload.productId);
    await this.database.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity, updated_at = NOW()`,
      [userId, payload.productId, payload.quantity],
    );
    return this.getCart(userId);
  }

  async updateItem(userId: string, productId: string, quantity: number) {
    await this.database.query(
      'UPDATE cart_items SET quantity = $3, updated_at = NOW() WHERE user_id = $1 AND product_id = $2',
      [userId, productId, Math.max(1, quantity)],
    );
    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: string) {
    await this.database.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [
      userId,
      productId,
    ]);
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    await this.database.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
    return this.getCart(userId);
  }
}
