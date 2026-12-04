import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class FiltroSismosDto {
  @ApiPropertyOptional({ description: 'Magnitude minima', example: 4.5 })
  @IsOptional() @Type(() => Number) @IsNumber() @Min(-2) @Max(10)
  magMin?: number;

  @ApiPropertyOptional({ description: 'Magnitude maxima', example: 9 })
  @IsOptional() @Type(() => Number) @IsNumber() @Min(-2) @Max(10)
  magMax?: number;

  @ApiPropertyOptional({ description: 'Profundidade maxima (km)', example: 70 })
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0)
  profMax?: number;

  @ApiPropertyOptional({ description: 'Ultimos N dias', example: 7, default: 7 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(365)
  dias?: number;

  @ApiPropertyOptional({ description: 'ID da regiao (tbl_003_regioes)' })
  @IsOptional() @Type(() => Number) @IsInt()
  regiaoId?: number;

  @ApiPropertyOptional({ description: 'Somente com alerta de tsunami' })
  @IsOptional() @Transform(({ value }) => value === true || value === 'true') @IsBoolean()
  tsunami?: boolean;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  pagina?: number;

  @ApiPropertyOptional({ default: 100, maximum: 500 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(500)
  limite?: number;
}
