import { ApplicationStatus, Role } from '@prisma/client'
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator'

export class CreateApplicationDto {
  @IsEnum(Role) role: Role
  @IsString() name: string
  @IsEmail() email: string
  @IsString() phone: string
  @IsString() location: string
  @IsString() nidNumber: string
  @IsString() institution: string
  @IsString() education: string
  @IsString() about: string
  @IsOptional() @IsString() petExperience?: string
  @IsString() nidFrontUrl: string
  @IsString() nidBackUrl: string
  @IsString() cvUrl: string
}
export class ReviewApplicationDto { @IsEnum(ApplicationStatus) status: ApplicationStatus }
