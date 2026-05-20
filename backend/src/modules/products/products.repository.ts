import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from '../../database/database.service';
import { slugify } from '../../utils/slug.util';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './interfaces/product.interface';

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: string;
  old_price?: string;
  stock: number;
  rating: string;
  reviews: number;
  badge?: string;
  image: string;
  description: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
};

@Injectable()
export class ProductsRepository {
  constructor(private readonly database: DatabaseService) {}

  async findAll(query?: { search?: string; category?: string }): Promise<Product[]> {
    const params: unknown[] = [];
    const filters = ['is_active = true'];

    if (query?.search) {
      params.push(`%${query.search.toLowerCase()}%`);
      filters.push(`(LOWER(name) LIKE $${params.length} OR LOWER(brand) LIKE $${params.length} OR LOWER(category) LIKE $${params.length})`);
    }

    if (query?.category) {
      params.push(query.category);
      filters.push(`category = $${params.length}`);
    }

    const result = await this.database.query<ProductRow>(
      `SELECT * FROM products WHERE ${filters.join(' AND ')} ORDER BY created_at DESC`,
      params,
    );
    return result.rows.map((row) => this.mapRow(row));
  }

  async getCategories(): Promise<string[]> {
    const result = await this.database.query<{ category: string }>(
      'SELECT DISTINCT category FROM products WHERE is_active = true ORDER BY category ASC',
    );
    return result.rows.map((row) => row.category);
  }

  async findById(id: string): Promise<Product> {
    const result = await this.database.query<ProductRow>('SELECT * FROM products WHERE id = $1', [id]);
    if (!result.rows[0]) throw new NotFoundException('Product not found.');
    return this.mapRow(result.rows[0]);
  }

  async create(payload: CreateProductDto): Promise<Product> {
    const result = await this.database.query<ProductRow>(
      `INSERT INTO products
       (id, name, slug, category, brand, price, old_price, stock, rating, reviews, badge, image, description, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        randomUUID(),
        payload.name,
        slugify(payload.name),
        payload.category,
        payload.brand,
        payload.price,
        payload.oldPrice || null,
        payload.stock,
        0, // rating
        0, // reviews
        payload.badge || null,
        payload.image,
        payload.description,
        payload.isActive ?? true,
      ],
    );
    return this.mapRow(result.rows[0]);
  }

  async update(id: string, payload: UpdateProductDto): Promise<Product> {
    const existing = await this.findById(id);
    const next = { ...existing, ...payload };
    const result = await this.database.query<ProductRow>(
      `UPDATE products
       SET name = $2, slug = $3, category = $4, brand = $5, price = $6, old_price = $7,
           stock = $8, badge = $9, image = $10, description = $11,
           is_active = $12, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        next.name,
        payload.name ? slugify(payload.name) : existing.slug,
        next.category,
        next.brand,
        next.price,
        next.oldPrice || null,
        next.stock,
        next.badge || null,
        next.image,
        next.description,
        next.isActive,
      ],
    );
    return this.mapRow(result.rows[0]);
  }

  async remove(id: string): Promise<Product> {
    const result = await this.database.query<ProductRow>(
      'UPDATE products SET is_active = false, updated_at = NOW() WHERE id = $1 RETURNING *',
      [id],
    );
    if (!result.rows[0]) throw new NotFoundException('Product not found.');
    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: ProductRow): Product {
    return {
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
  }
}
