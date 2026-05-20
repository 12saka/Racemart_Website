import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      name: 'Racemart API',
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
