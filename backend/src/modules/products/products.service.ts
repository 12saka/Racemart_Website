import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  findAll(query?: { search?: string; category?: string }) {
    return this.productsRepository.findAll(query);
  }

  getCategories() {
    return this.productsRepository.getCategories();
  }

  findById(id: string) {
    return this.productsRepository.findById(id);
  }

  create(payload: CreateProductDto) {
    return this.productsRepository.create(payload);
  }

  update(id: string, payload: UpdateProductDto) {
    return this.productsRepository.update(id, payload);
  }

  remove(id: string) {
    return this.productsRepository.remove(id);
  }
}
