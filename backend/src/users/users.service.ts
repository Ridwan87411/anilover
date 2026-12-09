import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { UpdateProfileDto } from './dto'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  async findPublic(id: string, activeRole?: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { id: true, email: true, name: true, phone: true, address: true, petType: true, careYears: true, photoUrl: true, role: true, status: true, createdAt: true } })
    if (!user) throw new NotFoundException('User not found')
    return activeRole ? { ...user, role: activeRole } : user
  }
  update(id: string, dto: UpdateProfileDto) { return this.prisma.user.update({ where: { id }, data: dto, select: { id: true, email: true, name: true, phone: true, address: true, petType: true, careYears: true, photoUrl: true, role: true } }) }
}
