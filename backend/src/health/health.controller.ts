import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';
import { SincronizacaoService } from '../sincronizacao/sincronizacao.service';

@ApiTags('health')
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sync: SincronizacaoService,
  ) {}

  /** Usado pelo UptimeRobot: status da API, do banco e da ultima sincronizacao. */
  @Get()
  async verificar() {
    let banco = 'ok';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      banco = 'erro';
    }
    const ultima = await this.sync.ultimaSincronizacao().catch(() => null);
    const minutos = ultima?.fim ? Math.round((Date.now() - ultima.fim.getTime()) / 60000) : null;
    return {
      status: banco === 'ok' && minutos !== null && minutos <= 30 ? 'ok' : 'degradado',
      banco,
      ultimaSincronizacao: ultima?.fim ?? null,
      minutosDesdeUltimaSincronizacao: minutos,
    };
  }
}
