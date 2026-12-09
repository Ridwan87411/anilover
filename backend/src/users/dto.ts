import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator'
export class UpdateProfileDto {
  @IsOptional() @IsString() @MinLength(2) name?: string
  @IsOptional() @IsString() phone?: string
  @IsOptional() @IsString() address?: string
  @IsOptional() @IsString() petType?: string
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) careYears?: number
  @IsOptional() @IsString() photoUrl?: string
}
