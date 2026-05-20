import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  create(payload: CreateUserDto) {
    return this.usersRepository.create(payload);
  }

  findAll() {
    return this.usersRepository.findAll();
  }

  findById(id: string) {
    return this.usersRepository.findById(id);
  }

  findPrivateByEmail(email: string) {
    return this.usersRepository.findPrivateByEmail(email);
  }
}
