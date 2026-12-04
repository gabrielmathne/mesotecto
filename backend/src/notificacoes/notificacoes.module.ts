import { Controller, Get, Injectable, Module, NotFoundException, Param, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UsuarioAtual, UsuarioToken } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/guards';
import { PrismaService } from '../prisma/prisma.service';

// Modulo pequeno: service, controller e module no mesmo arquivo.

@Injectable()
export class NotificacoesService {
  constructor(private readonly prisma: PrismaService) {}

  listar(usuarioId: number) {
    return this.prisma.notificacao.findMany({
      where: { alerta: { usuarioId } },
      include: { sismo: true },
      orderBy: { criadoEm: 'desc' },
      take: 100,
    });
  }

  async marcarComoLida(usuarioId: number, id: number) {
    const { count } = await this.prisma.notificacao.updateMany({
      where: { id, alerta: { usuarioId } },
      data: { lida: true },
    });
    if (!count) throw new NotFoundException('Notificacao nao encontrada');
    return { id, lida: true };
  }
}

@ApiTags('notificacoes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notificacoes')
export class NotificacoesController {
  constructor(private readonly notificacoes: NotificacoesService) {}

  @Get()
  listar(@UsuarioAtual() u: UsuarioToken) {
    return this.notificacoes.listar(u.id);
  }

  @Patch(':id/lida')
  marcarComoLida(@UsuarioAtual() u: UsuarioToken, @Param('id', ParseIntPipe) id: number) {
    return this.notificacoes.marcarComoLida(u.id, id);
  }
}

@Module({
  controllers: [NotificacoesController],
  providers: [NotificacoesService],
})
export class NotificacoesModule {}
