import { ListingStatus } from '@prisma/client'
import { Type } from 'class-transformer'
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator'

export class CreatePetDto {
  @IsString() type: string
  @IsString() @MinLength(2) name: string
  @IsString() age: string
  @IsOptional() @IsString() description?: string
  @IsString() quality: string
  @IsOptional() @IsString() skills?: string
  @Type(() => Number) @IsNumber() @Min(0) price: number
  @Type(() => Number) @IsInt() @Min(1) @Max(100) stock: number
  @IsBoolean() vaccinated: boolean
  @IsString() pickupLocation: string
  @IsArray() @ArrayMinSize(4) @ArrayMaxSize(4) @IsString({ each: true }) imageUrls: string[]
}

export class UpdatePetDto {
  @IsOptional() @IsString() name?: string
  @IsOptional() @IsString() description?: string
  @IsOptional() @IsString() quality?: string
  @IsOptional() @IsString() skills?: string
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) price?: number
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100) stock?: number
  @IsOptional() @IsEnum(ListingStatus) status?: ListingStatus
  @IsOptional() @IsArray() @ArrayMinSize(4) @ArrayMaxSize(4) @IsString({ each: true }) imageUrls?: string[]
}
