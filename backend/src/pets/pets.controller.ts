import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { Role } from '@prisma/client'
import { CurrentUser } from '../common/current-user.decorator'
import { Public } from '../common/public.decorator'
import { Roles } from '../common/roles.decorator'
import { AuthUser } from '../common/types'
import { CreatePetDto, UpdatePetDto } from './dto'
import { PetsService } from './pets.service'

@Controller('pets')
export class PetsController {
  constructor(private readonly pets: PetsService) {}
  @Public() @Get() list(@Query('type') type?: string) { return this.pets.list(type) }
  @Roles(Role.SELLER) @Get('mine') mine(@CurrentUser() user: AuthUser) { return this.pets.mine(user.id) }
  @Public() @Get(':id') one(@Param('id') id: string) { return this.pets.one(id) }
  @Roles(Role.SELLER) @Post() create(@CurrentUser() user: AuthUser, @Body() dto: CreatePetDto) { return this.pets.create(user.id, dto) }
  @Roles(Role.SELLER, Role.ADMIN) @Patch(':id') update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdatePetDto) { return this.pets.update(user, id, dto) }
  @Roles(Role.SELLER, Role.ADMIN) @Delete(':id') remove(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.pets.remove(user, id) }
}
