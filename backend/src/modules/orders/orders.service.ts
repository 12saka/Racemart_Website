import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly database: DatabaseService,
    private readonly cartService: CartService,
  ) {}

  async findAll(userId?: string) {
    const params = userId ? [userId] : [];
    const result = await this.database.query(
      `SELECT * FROM orders ${userId ? 'WHERE user_id = $1' : ''} ORDER BY created_at DESC`,
      params,
    );

    return Promise.all(result.rows.map((row) => this.hydrateOrder(row)));
  }

  async findById(id: string) {
    const result = await this.database.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (!result.rows[0]) return null;
    return this.hydrateOrder(result.rows[0]);
  }

  async updateStatus(id: string, status: string) {
    await this.database.query('UPDATE orders SET status = $2, updated_at = NOW() WHERE id = $1', [id, status]);
    return this.findById(id);
  }

  async create(userId: string, payload: CreateOrderDto) {
    const cart = await this.cartService.getCart(userId);
    if (!cart.items.length) throw new BadRequestException('Cart is empty.');

    const orderId = `RM-${Math.floor(100000 + Math.random() * 900000)}`;
    const status = payload.paymentMethod === 'cash' ? 'pending_payment' : 'paid';

    await this.database.query(
      `INSERT INTO orders
       (id, user_id, delivery_address, city, payment_method, status, subtotal, delivery, service_fee, total, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        orderId,
        userId,
        payload.deliveryAddress,
        payload.city,
        payload.paymentMethod,
        status,
        cart.totals.subtotal,
        cart.totals.delivery,
        cart.totals.serviceFee,
        cart.totals.total,
        payload.notes || null,
      ],
    );

    for (const item of cart.items) {
      await this.database.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity, line_total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          orderId,
          item.product.id,
          item.product.name,
          item.product.price,
          item.quantity,
          item.lineTotal,
        ],
      );
    }

    await this.cartService.clearCart(userId);
    const orders = await this.findAll(userId);
    return orders.find((order) => order.id === orderId);
  }

  async createAdmin(payload: { userId: string; deliveryAddress: string; city: string; paymentMethod: string; notes?: string; items: { productId: string; quantity: number }[] }) {
    const orderId = `RM-${Math.floor(100000 + Math.random() * 900000)}`;
    
    let subtotal = 0;
    const itemRows = [];
    
    for (const item of payload.items) {
      const product = await this.database.query('SELECT * FROM products WHERE id = $1', [item.productId]);
      if (!product.rows[0]) throw new BadRequestException(`Product ${item.productId} not found.`);
      const price = Number(product.rows[0].price);
      const lineTotal = price * item.quantity;
      subtotal += lineTotal;
      
      itemRows.push({
        productId: item.productId,
        name: product.rows[0].name,
        price,
        quantity: item.quantity,
        lineTotal
      });
    }
    
    const delivery = subtotal >= 10000 ? 0 : 250;
    const serviceFee = 99;
    const total = subtotal + delivery + serviceFee;
    const status = payload.paymentMethod === 'cash' ? 'pending_payment' : 'paid';

    await this.database.query(
      `INSERT INTO orders
       (id, user_id, delivery_address, city, payment_method, status, subtotal, delivery, service_fee, total, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        orderId,
        payload.userId,
        payload.deliveryAddress,
        payload.city,
        payload.paymentMethod,
        status,
        subtotal,
        delivery,
        serviceFee,
        total,
        payload.notes || null,
      ],
    );

    for (const row of itemRows) {
      await this.database.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity, line_total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          orderId,
          row.productId,
          row.name,
          row.price,
          row.quantity,
          row.lineTotal,
        ],
      );
    }

    return this.findById(orderId);
  }

  private async hydrateOrder(row) {
    const items = await this.database.query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC', [
      row.id,
    ]);

    const userRes = await this.database.query(
      'SELECT id, full_name, email, phone FROM users WHERE id = $1',
      [row.user_id],
    );
    const user = userRes.rows[0] || null;

    return {
      id: row.id,
      userId: row.user_id,
      deliveryAddress: row.delivery_address,
      city: row.city,
      paymentMethod: row.payment_method,
      status: row.status,
      notes: row.notes,
      totals: {
        subtotal: Number(row.subtotal),
        delivery: Number(row.delivery),
        serviceFee: Number(row.service_fee),
        total: Number(row.total),
      },
      customer: user ? {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone || 'N/A',
      } : null,
      items: items.rows.map((item) => ({
        productId: item.product_id,
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity,
        lineTotal: Number(item.line_total),
      })),
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString(),
    };
  }
}
