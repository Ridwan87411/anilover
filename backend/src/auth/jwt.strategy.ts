import { Injectable, UnauthorizedException } from '@nestjs/common'
import { Role } from '@prisma/client'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly prisma: PrismaService) {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: config.getOrThrow('JWT_SECRET') })
  }
  async validate(payload: { sub: string; role: Role }) {
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, email: true, role: true, canBuy: true, canSell: true, status: true } })
    if (!user || user.status !== 'ACTIVE') throw new UnauthorizedException()
    const hasRole = payload.role === Role.BUYER ? user.canBuy : payload.role === Role.SELLER ? user.canSell : user.role === payload.role
    if (!hasRole) throw new UnauthorizedException()
    return { id: user.id, email: user.email, role: payload.role }
  }
}
