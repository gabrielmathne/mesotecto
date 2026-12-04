import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritosService {
  constructor(private readonly prisma: PrismaService) {}

  listar(usuarioId: number) {
    return this.prisma.favorito.findMany({
      where: { usuarioId },
      include: { sismo: true },
      orderBy: { criadoEm: 'desc' },
    });
  }

  async criar(usuarioId: number, sismoId: number, anotacao?: string) {
    if (!(await this.prisma.sismo.findUnique({ where: { id: sismoId } }))) {
      throw new NotFoundException('Sismo nao encontrado');
    }
    const existente = await this.prisma.favorito.findUnique({
      where: { usuarioId_sismoId: { usuarioId, sismoId } },
    });
    if (existente) throw new ConflictException('Sismo ja esta nos favoritos');
    return this.prisma.favorito.create({ data: { usuarioId, sismoId, anotacao }, include: { sismo: true } });
  }

  async remover(usuarioId: number, sismoId: number) {
    const { count } = await this.prisma.favorito.deleteMany({ where: { usuarioId, sismoId } });
    if (!count) throw new NotFoundException('Favorito nao encontrado');
  }
}
