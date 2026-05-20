import { IsIn, IsOptional, IsString } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  deliveryAddress: string;

  @IsString()
  city: string;

  @IsIn(['mpesa', 'card', 'cash'])
  paymentMethod: 'mpesa' | 'card' | 'cash';

  @IsOptional()
  @IsString()
  notes?: string;
}
