import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UsuarioAtual, UsuarioToken } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/guards';
import { CriarAlertaDto } from './alerta.dto';
import { AlertasService } from './alertas.service';

@ApiTags('alertas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('alertas')
export class AlertasController {
  constructor(private readonly alertas: AlertasService) {}

  @Get()
  listar(@UsuarioAtual() u: UsuarioToken) {
    return this.alertas.listar(u.id);
  }

  @Post()
  criar(@UsuarioAtual() u: UsuarioToken, @Body() dto: CriarAlertaDto) {
    return this.alertas.criar(u.id, dto);
  }

  @Patch(':id/alternar')
  alternar(@UsuarioAtual() u: UsuarioToken, @Param('id', ParseIntPipe) id: number) {
    return this.alertas.alternarAtivo(u.id, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remover(@UsuarioAtual() u: UsuarioToken, @Param('id', ParseIntPipe) id: number) {
    return this.alertas.remover(u.id, id);
  }
}
