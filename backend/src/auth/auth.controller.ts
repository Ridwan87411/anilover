import { Body, Controller, Get, Post } from '@nestjs/common'
import { CurrentUser } from '../common/current-user.decorator'
import { Public } from '../common/public.decorator'
import { AuthUser } from '../common/types'
import { UsersService } from '../users/users.service'
import { AuthService } from './auth.service'
import { LoginDto, RegisterDto } from './dto'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly users: UsersService) {}
  @Public() @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto) }
  @Public() @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto) }
  @Get('me') me(@CurrentUser() user: AuthUser) { return this.users.findPublic(user.id, user.role) }
}
