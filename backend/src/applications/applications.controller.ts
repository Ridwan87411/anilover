import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { ApplicationStatus, Role } from '@prisma/client'
import { CurrentUser } from '../common/current-user.decorator'
import { Public } from '../common/public.decorator'
import { Roles } from '../common/roles.decorator'
import { AuthUser } from '../common/types'
import { ApplicationsService } from './applications.service'
import { CreateApplicationDto, ReviewApplicationDto } from './dto'

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}
  @Public() @Post() create(@Body() dto: CreateApplicationDto) { return this.applications.create(dto) }
  @Roles(Role.VERIFICATION, Role.ADMIN) @Get() list(@Query('role') role?: Role, @Query('status') status?: ApplicationStatus) { return this.applications.list(role, status) }
  @Roles(Role.VERIFICATION, Role.ADMIN) @Patch(':id/review') review(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: ReviewApplicationDto) { return this.applications.review(user, id, dto.status) }
}
