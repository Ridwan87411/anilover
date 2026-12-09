import { OrderStatus } from '@prisma/client'
import { Type } from 'class-transformer'
import { IsEnum, IsInt, IsString, Max, Min } from 'class-validator'

export class CreateOrderDto {
  @IsString() listingId: string
  @IsString() customerName: string
  @IsString() phone: string
  @IsString() deliveryAddress: string
  @Type(() => Number) @IsInt() @Min(1) @Max(100) quantity: number
  @IsString() paymentMethod: string
}

export class UpdateOrderStatusDto { @IsEnum(OrderStatus) status: OrderStatus }
