import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AtualizarRegiaoDto, CriarRegiaoDto } from './regiao.dto';

@Injectable()
export class RegioesService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.regiao.findMany({ orderBy: { nome: 'asc' } });
  }

  criar(dto: CriarRegiaoDto) {
    return this.prisma.regiao.create({ data: dto });
  }

  async atualizar(id: number, dto: AtualizarRegiaoDto) {
    await this.garantirExiste(id);
    return this.prisma.regiao.update({ where: { id }, data: dto });
  }

  async remover(id: number) {
    await this.garantirExiste(id);
    await this.prisma.regiao.delete({ where: { id } });
  }

  private async garantirExiste(id: number) {
    if (!(await this.prisma.regiao.findUnique({ where: { id } }))) {
      throw new NotFoundException('Regiao nao encontrada');
    }
  }
}
