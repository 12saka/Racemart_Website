import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from '../../database/database.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { Supplier } from './interfaces/supplier.interface';

type SupplierRow = {
  id: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  category?: string;
  created_at: Date;
  updated_at: Date;
};

@Injectable()
export class SuppliersRepository {
  constructor(private readonly database: DatabaseService) {}

  async create(payload: CreateSupplierDto): Promise<Supplier> {
    const email = payload.email?.toLowerCase().trim();
    if (email) {
      const existing = await this.findByEmail(email);
      if (existing) {
        throw new ConflictException('A supplier with this email already exists.');
      }
    }

    const result = await this.database.query<SupplierRow>(
      `INSERT INTO suppliers (id, name, contact_name, email, phone, address, category)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        randomUUID(),
        payload.name.trim(),
        payload.contactName?.trim() || null,
        email || null,
        payload.phone?.trim() || null,
        payload.address?.trim() || null,
        payload.category?.trim() || null,
      ],
    );

    return this.mapRow(result.rows[0]);
  }

  async findAll(): Promise<Supplier[]> {
    const result = await this.database.query<SupplierRow>('SELECT * FROM suppliers ORDER BY created_at DESC');
    return result.rows.map((row) => this.mapRow(row));
  }

  async findById(id: string): Promise<Supplier> {
    const result = await this.database.query<SupplierRow>('SELECT * FROM suppliers WHERE id = $1', [id]);
    if (!result.rows[0]) throw new NotFoundException('Supplier not found.');
    return this.mapRow(result.rows[0]);
  }

  async findByEmail(email: string): Promise<Supplier | undefined> {
    const result = await this.database.query<SupplierRow>('SELECT * FROM suppliers WHERE email = $1', [
      email.toLowerCase().trim(),
    ]);
    return result.rows[0] ? this.mapRow(result.rows[0]) : undefined;
  }

  private mapRow(row: SupplierRow): Supplier {
    return {
      id: row.id,
      name: row.name,
      contactName: row.contact_name,
      email: row.email,
      phone: row.phone,
      address: row.address,
      category: row.category,
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString(),
    };
  }
}
