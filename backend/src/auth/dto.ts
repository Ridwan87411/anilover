import { Role } from '@prisma/client'
import { Type } from 'class-transformer'
import { IsEmail, IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator'

export class RegisterDto {
  @IsEmail() email: string
  @IsString() @MinLength(8) password: string
  @IsString() @MinLength(2) name: string
  @IsOptional() @IsString() phone?: string
  @IsOptional() @IsString() address?: string
  @IsOptional() @IsString() petType?: string
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) careYears?: number
  @IsEnum(Role) role: Role
  @IsOptional() @IsString() nidNumber?: string
  @IsOptional() @IsString() nidFrontUrl?: string
  @IsOptional() @IsString() nidBackUrl?: string
}

export class LoginDto {
  @IsEmail() email: string
  @IsString() password: string
  @IsEnum(Role) role: Role
}
