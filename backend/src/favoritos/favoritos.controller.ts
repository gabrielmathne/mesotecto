import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
import { UsuarioAtual, UsuarioToken } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/guards';
import { FavoritosService } from './favoritos.service';

export class CriarFavoritoDto {
  @ApiProperty() @IsInt()
  sismoId!: number;

  @ApiPropertyOptional({ example: 'Usar no seminario de tectonica' })
  @IsOptional() @IsString() @MaxLength(500)
  anotacao?: string;
}

@ApiTags('favoritos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('favoritos')
export class FavoritosController {
  constructor(private readonly favoritos: FavoritosService) {}

  @Get()
  listar(@UsuarioAtual() u: UsuarioToken) {
    return this.favoritos.listar(u.id);
  }

  @Post()
  criar(@UsuarioAtual() u: UsuarioToken, @Body() dto: CriarFavoritoDto) {
    return this.favoritos.criar(u.id, dto.sismoId, dto.anotacao);
  }

  @Delete(':sismoId')
  @HttpCode(204)
  remover(@UsuarioAtual() u: UsuarioToken, @Param('sismoId', ParseIntPipe) sismoId: number) {
    return this.favoritos.remover(u.id, sismoId);
  }
}
