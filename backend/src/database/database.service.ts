import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, QueryResult, QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor(private readonly configService: ConfigService) {
    const connectionString = this.configService.get<string>('database.url');
    this.pool = new Pool(
      connectionString
        ? { connectionString }
        : {
            host: this.configService.get<string>('database.host'),
            port: this.configService.get<number>('database.port'),
            database: this.configService.get<string>('database.name'),
            user: this.configService.get<string>('database.user'),
            password: this.configService.get<string>('database.password'),
          },
    );
  }

  query<T extends QueryResultRow = any>(text: string, params: unknown[] = []): Promise<QueryResult<T>> {
    return this.pool.query<T>(text, params);
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
