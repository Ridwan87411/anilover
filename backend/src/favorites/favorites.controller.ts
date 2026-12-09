import { Controller, Delete, Get, Param, Post } from '@nestjs/common'
import { Role } from '@prisma/client'
import { CurrentUser } from '../common/current-user.decorator'
import { Roles } from '../common/roles.decorator'
import { AuthUser } from '../common/types'
import { FavoritesService } from './favorites.service'

@Roles(Role.BUYER)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favorites: FavoritesService) {}
  @Get() list(@CurrentUser() user: AuthUser) { return this.favorites.list(user.id) }
  @Post(':listingId') add(@CurrentUser() user: AuthUser, @Param('listingId') listingId: string) { return this.favorites.add(user.id, listingId) }
  @Delete(':listingId') remove(@CurrentUser() user: AuthUser, @Param('listingId') listingId: string) { return this.favorites.remove(user.id, listingId) }
}
