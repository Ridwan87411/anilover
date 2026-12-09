import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}
  list(userId: string) { return this.prisma.favorite.findMany({ where: { userId }, include: { listing: true }, orderBy: { createdAt: 'desc' } }) }
  async add(userId: string, listingId: string) {
    if (!(await this.prisma.petListing.findUnique({ where: { id: listingId } }))) throw new NotFoundException('Pet listing not found')
    return this.prisma.favorite.upsert({ where: { userId_listingId: { userId, listingId } }, update: {}, create: { userId, listingId } })
  }
  remove(userId: string, listingId: string) { return this.prisma.favorite.deleteMany({ where: { userId, listingId } }) }
}
