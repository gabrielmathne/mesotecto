import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

/** Informe regiaoId OU (latitude + longitude + raioKm). */
export class CriarAlertaDto {
  @ApiPropertyOptional({ description: 'Regiao cadastrada (tbl_003_regioes)' })
  @IsOptional() @IsInt()
  regiaoId?: number;

  @ApiPropertyOptional({ example: -15.79 }) @IsOptional() @IsNumber() @Min(-90) @Max(90)
  latitude?: number;

  @ApiPropertyOptional({ example: -47.88 }) @IsOptional() @IsNumber() @Min(-180) @Max(180)
  longitude?: number;

  @ApiPropertyOptional({ example: 500, description: 'Raio em km a partir do ponto' })
  @IsOptional() @IsNumber() @Min(1) @Max(20000)
  raioKm?: number;

  @ApiProperty({ example: 4.5 }) @IsNumber() @Min(0) @Max(10)
  magnitudeMin!: number;
}
