import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CriarAlertaDto } from './alerta.dto';

@Injectable()
export class AlertasService {
  constructor(private readonly prisma: PrismaService) {}

  listar(usuarioId: number) {
    return this.prisma.alerta.findMany({
      where: { usuarioId },
      include: { regiao: true },
      orderBy: { criadoEm: 'desc' },
    });
  }

  async criar(usuarioId: number, dto: CriarAlertaDto) {
    const temPonto = dto.latitude !== undefined && dto.longitude !== undefined && dto.raioKm !== undefined;
    if (!dto.regiaoId === !temPonto) {
      throw new BadRequestException('Informe regiaoId OU latitude + longitude + raioKm');
    }
    if (dto.regiaoId && !(await this.prisma.regiao.findUnique({ where: { id: dto.regiaoId } }))) {
      throw new NotFoundException('Regiao nao encontrada');
    }
    return this.prisma.alerta.create({ data: { ...dto, usuarioId }, include: { regiao: true } });
  }

  async alternarAtivo(usuarioId: number, id: number) {
    const alerta = await this.buscarDoUsuario(usuarioId, id);
    return this.prisma.alerta.update({ where: { id }, data: { ativo: !alerta.ativo } });
  }

  async remover(usuarioId: number, id: number) {
    await this.buscarDoUsuario(usuarioId, id);
    await this.prisma.alerta.delete({ where: { id } });
  }

  /** Garante que o alerta pertence ao usuario do token (evita acesso a dados de terceiros). */
  private async buscarDoUsuario(usuarioId: number, id: number) {
    const alerta = await this.prisma.alerta.findFirst({ where: { id, usuarioId } });
    if (!alerta) throw new NotFoundException('Alerta nao encontrado');
    return alerta;
  }
}
