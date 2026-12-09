import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { ListingStatus, OrderStatus, Prisma, Role } from '@prisma/client'
import { AuthUser } from '../common/types'
import { PrismaService } from '../prisma/prisma.service'
import { CreateOrderDto } from './dto'

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}
  create(buyerId: string, dto: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      const listing = await tx.petListing.findUnique({ where: { id: dto.listingId }, include: { seller: true } })
      if (!listing || listing.status !== ListingStatus.ACTIVE) throw new NotFoundException('Active listing not found')
      const updated = await tx.petListing.updateMany({ where: { id: listing.id, stock: { gte: dto.quantity }, status: ListingStatus.ACTIVE }, data: { stock: { decrement: dto.quantity } } })
      if (!updated.count) throw new ConflictException('Requested quantity is no longer available')
      const total = new Prisma.Decimal(listing.price).mul(dto.quantity)
      const order = await tx.order.create({ data: { ...dto, buyerId, unitPrice: listing.price, total }, include: { listing: true } })
      if (listing.stock === dto.quantity) await tx.petListing.update({ where: { id: listing.id }, data: { status: ListingStatus.SOLD_OUT } })
      await tx.notification.create({ data: { userId: listing.sellerId, title: 'New pet order', message: `${dto.customerName} ordered ${dto.quantity} × ${listing.name}`, data: { orderId: order.id } } })
      return order
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
  }
  mine(buyerId: string) { return this.prisma.order.findMany({ where: { buyerId }, include: { listing: true, delivery: { select: { id: true, name: true, phone: true } } }, orderBy: { createdAt: 'desc' } }) }
  sellerOrders(sellerId: string) { return this.prisma.order.findMany({ where: { listing: { sellerId } }, include: { listing: true, buyer: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'desc' } }) }
  all() { return this.prisma.order.findMany({ include: { listing: true, buyer: { select: { name: true, email: true, phone: true } }, delivery: { select: { name: true, email: true } } }, orderBy: { createdAt: 'desc' } }) }
  available() { return this.prisma.order.findMany({ where: { deliveryId: null, status: { in: [OrderStatus.PENDING, OrderStatus.ACCEPTED] } }, include: { listing: true }, orderBy: { createdAt: 'asc' } }) }
  deliveryMine(deliveryId: string) { return this.prisma.order.findMany({ where: { deliveryId }, include: { listing: true, buyer: { select: { name: true, email: true, phone: true } } }, orderBy: { createdAt: 'desc' } }) }
  async claim(deliveryId: string, orderId: string) {
    const result = await this.prisma.order.updateMany({ where: { id: orderId, deliveryId: null, status: { in: [OrderStatus.PENDING, OrderStatus.ACCEPTED] } }, data: { deliveryId, status: OrderStatus.ASSIGNED } })
    if (!result.count) throw new ConflictException('Order has already been assigned or is unavailable')
    return this.prisma.order.findUnique({ where: { id: orderId }, include: { listing: true } })
  }
  async release(deliveryId: string, orderId: string) {
    const result = await this.prisma.order.updateMany({ where: { id: orderId, deliveryId, status: OrderStatus.ASSIGNED }, data: { deliveryId: null, status: OrderStatus.ACCEPTED } })
    if (!result.count) throw new ConflictException('Only your assigned, uncollected delivery can be cancelled')
    return { released: true }
  }
  async updateStatus(user: AuthUser, id: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { listing: true } })
    if (!order) throw new NotFoundException('Order not found')
    const allowed = user.role === Role.ADMIN || order.buyerId === user.id || order.listing.sellerId === user.id || order.deliveryId === user.id
    if (!allowed) throw new ForbiddenException()
    const permitted =
      user.role === Role.ADMIN ||
      (user.role === Role.BUYER && order.buyerId === user.id && status === OrderStatus.CANCELLED && order.status === OrderStatus.PENDING) ||
      (user.role === Role.SELLER && order.listing.sellerId === user.id && status === OrderStatus.ACCEPTED && order.status === OrderStatus.PENDING) ||
      (user.role === Role.DELIVERY && order.deliveryId === user.id && status === OrderStatus.PICKED_UP && order.status === OrderStatus.ASSIGNED) ||
      (user.role === Role.DELIVERY && order.deliveryId === user.id && status === OrderStatus.DELIVERED && order.status === OrderStatus.PICKED_UP)
    if (!permitted) throw new BadRequestException(`Your role cannot change ${order.status} to ${status}`)
    return this.prisma.order.update({ where: { id }, data: { status } })
  }
}
