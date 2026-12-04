import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FiltroSismosDto } from './filtro-sismos.dto';
import { SismosService } from './sismos.service';

@ApiTags('sismos')
@Controller('sismos')
export class SismosController {
  constructor(private readonly sismos: SismosService) {}

  @Get()
  listar(@Query() filtro: FiltroSismosDto) {
    return this.sismos.listar(filtro);
  }

  // Declarada antes de ':id' para nao ser capturada como um id
  @Get('estatisticas')
  estatisticas(@Query() filtro: FiltroSismosDto) {
    return this.sismos.estatisticas(filtro);
  }

  @Get(':id')
  detalhe(@Param('id', ParseIntPipe) id: number) {
    return this.sismos.detalhe(id);
  }
}
