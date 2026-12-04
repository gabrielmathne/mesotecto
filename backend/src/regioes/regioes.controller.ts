import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Perfil } from '@prisma/client';
import { Perfis } from '../common/auth.decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { AtualizarRegiaoDto, CriarRegiaoDto } from './regiao.dto';
import { RegioesService } from './regioes.service';

@ApiTags('regioes')
@Controller('regioes')
export class RegioesController {
  constructor(private readonly regioes: RegioesService) {}

  @Get()
  listar() {
    return this.regioes.listar();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Perfis(Perfil.ADMIN)
  @Post()
  criar(@Body() dto: CriarRegiaoDto) {
    return this.regioes.criar(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Perfis(Perfil.ADMIN)
  @Patch(':id')
  atualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: AtualizarRegiaoDto) {
    return this.regioes.atualizar(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Perfis(Perfil.ADMIN)
  @Delete(':id')
  @HttpCode(204)
  remover(@Param('id', ParseIntPipe) id: number) {
    return this.regioes.remover(id);
  }
}
