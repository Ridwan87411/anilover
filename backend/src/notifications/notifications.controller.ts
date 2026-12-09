import { Controller, Get, Param, Patch } from '@nestjs/common'
import { CurrentUser } from '../common/current-user.decorator'
import { AuthUser } from '../common/types'
import { NotificationsService } from './notifications.service'

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}
  @Get() list(@CurrentUser() user: AuthUser) { return this.notifications.list(user.id) }
  @Patch('read-all') readAll(@CurrentUser() user: AuthUser) { return this.notifications.markAllRead(user.id) }
  @Patch(':id/read') read(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.notifications.markRead(user.id, id) }
}
