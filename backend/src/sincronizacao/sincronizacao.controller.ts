import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Perfil } from '@prisma/client';
import { Perfis } from '../common/auth.decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { SincronizacaoService } from './sincronizacao.service';

@ApiTags('sincronizacoes (admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Perfis(Perfil.ADMIN)
@Controller('sincronizacoes')
export class SincronizacaoController {
  constructor(private readonly sync: SincronizacaoService) {}

  @Get()
  listar() {
    return this.sync.listar();
  }

  /** Dispara uma sincronizacao manual (util para popular o banco pela 1a vez). */
  @Post('executar')
  executar() {
    return this.sync.sincronizar();
  }

  /** Importa os sismos de magnitude 2.5+ dos ultimos 30 dias (carga inicial / recuperacao). */
  @Post('carga-inicial')
  cargaInicial() {
    return this.sync.sincronizar(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_month.geojson',
    );
  }
}
