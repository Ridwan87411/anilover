import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common'
import { Role } from '@prisma/client'
import { CurrentUser } from '../common/current-user.decorator'
import { Roles } from '../common/roles.decorator'
import { AuthUser } from '../common/types'
import { CreateOrderDto, UpdateOrderStatusDto } from './dto'
import { OrdersService } from './orders.service'

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Roles(Role.BUYER) @Post() create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) { return this.orders.create(user.id, dto) }
  @Roles(Role.BUYER) @Get('mine') mine(@CurrentUser() user: AuthUser) { return this.orders.mine(user.id) }
  @Roles(Role.SELLER) @Get('seller') seller(@CurrentUser() user: AuthUser) { return this.orders.sellerOrders(user.id) }
  @Roles(Role.ADMIN) @Get('admin-all') all() { return this.orders.all() }
  @Roles(Role.DELIVERY) @Get('available') available() { return this.orders.available() }
  @Roles(Role.DELIVERY) @Get('delivery-mine') deliveryMine(@CurrentUser() user: AuthUser) { return this.orders.deliveryMine(user.id) }
  @Roles(Role.DELIVERY) @Post(':id/claim') claim(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.orders.claim(user.id, id) }
  @Roles(Role.DELIVERY) @Post(':id/release') release(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.orders.release(user.id, id) }
  @Roles(Role.BUYER, Role.SELLER, Role.DELIVERY, Role.ADMIN) @Patch(':id/status') status(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateOrderStatusDto) { return this.orders.updateStatus(user, id, dto.status) }
}
