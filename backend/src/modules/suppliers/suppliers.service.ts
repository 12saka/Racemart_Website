import { Injectable } from '@nestjs/common';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { SuppliersRepository } from './suppliers.repository';

@Injectable()
export class SuppliersService {
  constructor(private readonly suppliersRepository: SuppliersRepository) {}

  create(payload: CreateSupplierDto) {
    return this.suppliersRepository.create(payload);
  }

  findAll() {
    return this.suppliersRepository.findAll();
  }

  findById(id: string) {
    return this.suppliersRepository.findById(id);
  }
}
