import { Body, Controller, Patch } from '@nestjs/common'
import { CurrentUser } from '../common/current-user.decorator'
import { AuthUser } from '../common/types'
import { UpdateProfileDto } from './dto'
import { UsersService } from './users.service'

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Patch('me') update(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) { return this.users.update(user.id, dto) }
}
