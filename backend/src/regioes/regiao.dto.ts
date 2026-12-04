import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CriarRegiaoDto {
  @ApiProperty({ example: 'Brasil' }) @IsString() @MaxLength(80)
  nome!: string;

  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(255)
  descricao?: string;

  @ApiProperty({ example: -34 }) @IsNumber() @Min(-90) @Max(90)
  latMin!: number;

  @ApiProperty({ example: 5.5 }) @IsNumber() @Min(-90) @Max(90)
  latMax!: number;

  @ApiProperty({ example: -74 }) @IsNumber() @Min(-180) @Max(180)
  lonMin!: number;

  @ApiProperty({ example: -34 }) @IsNumber() @Min(-180) @Max(180)
  lonMax!: number;
}

export class AtualizarRegiaoDto extends PartialType(CriarRegiaoDto) {}
