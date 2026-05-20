import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from '../../database/database.service';
import { hashPassword } from '../../utils/password.util';
import { CreateUserDto } from './dto/create-user.dto';
import { PublicUser, User } from './interfaces/user.interface';

type UserRow = {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  password_hash: string;
  role: User['role'];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
};

@Injectable()
export class UsersRepository {
  constructor(private readonly database: DatabaseService) {}

  async create(payload: CreateUserDto): Promise<PublicUser> {
    const email = payload.email.toLowerCase().trim();
    const existing = await this.findPrivateByEmail(email);
    if (existing) throw new ConflictException('A user with this email already exists.');

    const result = await this.database.query<UserRow>(
      `INSERT INTO users (id, full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        randomUUID(),
        payload.fullName.trim(),
        email,
        payload.phone || null,
        hashPassword(payload.password),
        payload.role || 'customer',
      ],
    );

    return this.toPublicUser(this.mapRow(result.rows[0]));
  }

  async findAll(): Promise<PublicUser[]> {
    const result = await this.database.query<UserRow>('SELECT * FROM users ORDER BY created_at DESC');
    return result.rows.map((row) => this.toPublicUser(this.mapRow(row)));
  }

  async findById(id: string): Promise<PublicUser> {
    const result = await this.database.query<UserRow>('SELECT * FROM users WHERE id = $1', [id]);
    if (!result.rows[0]) throw new NotFoundException('User not found.');
    return this.toPublicUser(this.mapRow(result.rows[0]));
  }

  async findPrivateByEmail(email: string): Promise<User | undefined> {
    const result = await this.database.query<UserRow>('SELECT * FROM users WHERE email = $1', [
      email.toLowerCase().trim(),
    ]);
    return result.rows[0] ? this.mapRow(result.rows[0]) : undefined;
  }

  toPublicUser(user: User): PublicUser {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  private mapRow(row: UserRow): User {
    return {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      passwordHash: row.password_hash,
      role: row.role,
      isActive: row.is_active,
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString(),
    };
  }
}
