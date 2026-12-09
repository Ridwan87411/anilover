import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { ApplicationStatus, Role } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'
import { AuthUser } from '../common/types'
import { PrismaService } from '../prisma/prisma.service'
import { CreateApplicationDto } from './dto'

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}
  create(dto: CreateApplicationDto) {
    if (dto.role !== Role.DELIVERY && dto.role !== Role.VERIFICATION) throw new BadRequestException('Unsupported career role')
    return this.prisma.jobApplication.create({ data: { ...dto, email: dto.email.toLowerCase() } })
  }
  list(role?: Role, status?: ApplicationStatus) { return this.prisma.jobApplication.findMany({ where: { role, status }, orderBy: { createdAt: 'asc' } }) }
  async review(reviewer: AuthUser, id: string, status: ApplicationStatus) {
    if (status === ApplicationStatus.PENDING) throw new BadRequestException('Choose APPROVED or REJECTED')
    const application = await this.prisma.jobApplication.findUnique({ where: { id } })
    if (!application) throw new NotFoundException('Application not found')
    if (application.role === Role.VERIFICATION && reviewer.role !== Role.ADMIN) throw new BadRequestException('Only admins approve verification officers')
    if (application.status !== ApplicationStatus.PENDING) throw new BadRequestException('Application has already been reviewed')
    if (status === ApplicationStatus.REJECTED) return this.prisma.jobApplication.update({ where: { id }, data: { status, reviewedById: reviewer.id, reviewedAt: new Date() } })
    const temporaryPassword = randomBytes(12).toString('base64url')
    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { name: application.name, email: application.email, phone: application.phone, address: application.location, nidNumber: application.nidNumber, nidFrontUrl: application.nidFrontUrl, nidBackUrl: application.nidBackUrl, role: application.role, passwordHash: await bcrypt.hash(temporaryPassword, 12) } })
      const reviewed = await tx.jobApplication.update({ where: { id }, data: { status, applicantId: user.id, reviewedById: reviewer.id, reviewedAt: new Date() } })
      return { reviewed, employee: { id: user.id, email: user.email, role: user.role } }
    })
    return { ...result, temporaryPassword }
  }
}
