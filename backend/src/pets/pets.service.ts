import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { ListingStatus, Role } from '@prisma/client'
import { AuthUser } from '../common/types'
import { PrismaService } from '../prisma/prisma.service'
import { CreatePetDto, UpdatePetDto } from './dto'

@Injectable()
export class PetsService {
  constructor(private readonly prisma: PrismaService) {}
  list(type?: string) { return this.prisma.petListing.findMany({ where: { status: ListingStatus.ACTIVE, stock: { gt: 0 }, ...(type ? { type: { equals: type, mode: 'insensitive' as const } } : {}) }, include: { seller: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'desc' } }) }
  async one(id: string) {
    const pet = await this.prisma.petListing.findUnique({ where: { id }, include: { seller: { select: { id: true, name: true, email: true } } } })
    if (!pet || pet.status === ListingStatus.REMOVED) throw new NotFoundException('Pet listing not found')
    return pet
  }
  mine(sellerId: string) { return this.prisma.petListing.findMany({ where: { sellerId }, orderBy: { createdAt: 'desc' } }) }
  create(sellerId: string, dto: CreatePetDto) { return this.prisma.petListing.create({ data: { ...dto, imageUrl: dto.imageUrls[0], sellerId } }) }
  async update(user: AuthUser, id: string, dto: UpdatePetDto) {
    const pet = await this.one(id)
    if (pet.sellerId !== user.id && user.role !== Role.ADMIN) throw new ForbiddenException()
    return this.prisma.petListing.update({ where: { id }, data: { ...dto, ...(dto.stock === 0 ? { status: ListingStatus.SOLD_OUT } : {}) } })
  }
  remove(user: AuthUser, id: string) { return this.update(user, id, { status: ListingStatus.REMOVED }) }
}
