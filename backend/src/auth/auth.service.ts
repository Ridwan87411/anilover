import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { Role } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'
import { LoginDto, RegisterDto } from './dto'

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService, private readonly config: ConfigService) {}
  async register(dto: RegisterDto) {
    if (dto.role !== Role.BUYER && dto.role !== Role.SELLER) throw new BadRequestException('Public registration is only available to buyers and sellers')
    if (dto.role === Role.SELLER && (!dto.nidNumber || !dto.nidFrontUrl || !dto.nidBackUrl)) throw new BadRequestException('Seller identity documents are required')
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } })
    if (exists) {
      if (exists.role !== Role.BUYER && exists.role !== Role.SELLER) throw new BadRequestException('This email belongs to an employee account')
      if (!(await bcrypt.compare(dto.password, exists.passwordHash))) throw new UnauthorizedException('This email already exists. Enter its current password to add another account role.')
      if ((dto.role === Role.BUYER && exists.canBuy) || (dto.role === Role.SELLER && exists.canSell)) throw new BadRequestException(`This email is already registered as a ${dto.role.toLowerCase()} account`)
      const user = await this.prisma.user.update({
        where: { id: exists.id },
        data: dto.role === Role.BUYER
          ? { canBuy: true, name: dto.name, phone: dto.phone ?? exists.phone }
          : { canSell: true, name: dto.name, phone: dto.phone ?? exists.phone, nidNumber: dto.nidNumber, nidFrontUrl: dto.nidFrontUrl, nidBackUrl: dto.nidBackUrl },
        select: this.publicUser,
      })
      return { message: `${dto.role === Role.BUYER ? 'Buyer' : 'Seller'} access added successfully. Please sign in.`, user }
    }
    const { password, ...profile } = dto
    const user = await this.prisma.user.create({ data: { ...profile, email: dto.email.toLowerCase(), passwordHash: await bcrypt.hash(password, 12), canBuy: dto.role === Role.BUYER, canSell: dto.role === Role.SELLER }, select: this.publicUser })
    return { message: 'Account created successfully. Please sign in.', user }
  }
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } })
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash)) || user.status !== 'ACTIVE') throw new UnauthorizedException('Invalid email or password')
    const hasRole = dto.role === Role.BUYER ? user.canBuy : dto.role === Role.SELLER ? user.canSell : user.role === dto.role
    if (!hasRole) throw new UnauthorizedException(`This email does not have ${dto.role.toLowerCase()} access. Use Sign up to add this role.`)
    return this.issueToken(user, dto.role)
  }
  private issueToken(user: { id: string; email: string; name: string; role: Role }, activeRole = user.role) {
    return { accessToken: this.jwt.sign({ sub: user.id, email: user.email, role: activeRole }), user: { id: user.id, email: user.email, name: user.name, role: activeRole } }
  }
  private publicUser = { id: true, email: true, name: true, role: true, canBuy: true, canSell: true, phone: true, address: true, petType: true, careYears: true, photoUrl: true } as const
}
