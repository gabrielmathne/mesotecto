import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Sismo, StatusSincronizacao } from '@prisma/client';
import { dentroDaCaixa, distanciaKm } from '../common/geo';
import { PrismaService } from '../prisma/prisma.service';

/** Formato (resumido) de um evento no feed GeoJSON do USGS. */
interface UsgsFeature {
  id: string;
  properties: {
    mag: number | null;
    magType: string | null;
    place: string | null;
    time: number;
    tsunami: number;
    url: string;
  };
  geometry: { coordinates: [number, number, number] }; // [longitude, latitude, profundidade km]
}

const FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/';
const HORA = 60 * 60 * 1000;

@Injectable()
export class SincronizacaoService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SincronizacaoService.name);
  private emExecucao = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private get habilitado() {
    return this.config.get('SYNC_ENABLED', 'true') === 'true';
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async executarAgendado() {
    if (!this.habilitado) return;
    await this.sincronizar();
  }

  /**
   * Ao iniciar (ou acordar, na hospedagem gratuita que "dorme" sem acesso), recupera o periodo
   * em que a API ficou parada: escolhe o feed do USGS que cobre o intervalo desde a ultima
   * sincronizacao. Com o banco vazio, faz a carga inicial (M2.5+ dos ultimos 30 dias).
   * Roda em segundo plano para nao atrasar a subida da API.
   */
  onApplicationBootstrap() {
    if (!this.habilitado) return;
    setImmediate(async () => {
      try {
        const ultima = await this.ultimaSincronizacao();
        const parado = ultima?.fim ? Date.now() - ultima.fim.getTime() : Infinity;
        const feed =
          parado <= HORA ? 'all_hour' :
          parado <= 24 * HORA ? 'all_day' :
          parado <= 7 * 24 * HORA ? 'all_week' : '2.5_month';
        this.logger.log(`Recuperando dados do periodo parado (feed ${feed})`);
        await this.sincronizar(`${FEED}${feed}.geojson`);
      } catch (erro) {
        this.logger.error(`Falha na recuperacao inicial: ${erro instanceof Error ? erro.message : erro}`);
      }
    });
  }

  /** Importa os sismos do feed do USGS e dispara as notificacoes dos alertas. */
  async sincronizar(url = this.config.get<string>('USGS_FEED_URL')!) {
    if (this.emExecucao) return { ignorado: true };
    this.emExecucao = true;
    const registro = await this.prisma.sincronizacao.create({ data: { status: StatusSincronizacao.SUCESSO } });

    try {
      const resp = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (!resp.ok) throw new Error(`USGS respondeu HTTP ${resp.status}`);
      const { features } = (await resp.json()) as { features: UsgsFeature[] };

      let importados = 0;
      for (const f of features) {
        if (f.properties.mag === null) continue; // eventos sem magnitude calculada
        const [longitude, latitude, profundidadeKm] = f.geometry.coordinates;
        const dados = {
          magnitude: f.properties.mag,
          tipoMagnitude: f.properties.magType,
          local: f.properties.place ?? 'Local desconhecido',
          latitude,
          longitude,
          profundidadeKm,
          dataHora: new Date(f.properties.time),
          tsunami: f.properties.tsunami === 1,
          url: f.properties.url,
        };
        // Upsert pelo ID do USGS: evita duplicados e aplica revisoes de magnitude
        const sismo = await this.prisma.sismo.upsert({
          where: { usgsId: f.id },
          update: dados,
          create: { usgsId: f.id, ...dados },
        });
        await this.verificarAlertas(sismo);
        importados++;
      }

      await this.prisma.sincronizacao.update({
        where: { id: registro.id },
        data: { fim: new Date(), importados },
      });
      this.logger.log(`Sincronizacao concluida: ${importados} sismos processados`);
      return { importados };
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : String(erro);
      await this.prisma.sincronizacao.update({
        where: { id: registro.id },
        data: { fim: new Date(), status: StatusSincronizacao.ERRO, mensagemErro: mensagem },
      });
      this.logger.error(`Falha na sincronizacao: ${mensagem}`);
      return { erro: mensagem };
    } finally {
      this.emExecucao = false;
    }
  }

  ultimaSincronizacao() {
    return this.prisma.sincronizacao.findFirst({
      where: { status: StatusSincronizacao.SUCESSO, fim: { not: null } },
      orderBy: { inicio: 'desc' },
    });
  }

  listar() {
    return this.prisma.sincronizacao.findMany({ orderBy: { inicio: 'desc' }, take: 50 });
  }

  private async verificarAlertas(sismo: Sismo) {
    const alertas = await this.prisma.alerta.findMany({
      where: { ativo: true, magnitudeMin: { lte: sismo.magnitude } },
      include: { regiao: true },
    });
    for (const a of alertas) {
      const atende = a.regiao
        ? dentroDaCaixa(sismo.latitude, sismo.longitude, a.regiao)
        : a.latitude !== null && a.longitude !== null && a.raioKm !== null &&
          distanciaKm(a.latitude, a.longitude, sismo.latitude, sismo.longitude) <= a.raioKm;
      if (!atende) continue;
      // @@unique(alertaId, sismoId) garante uma unica notificacao por alerta/sismo
      await this.prisma.notificacao.upsert({
        where: { alertaId_sismoId: { alertaId: a.id, sismoId: sismo.id } },
        update: {},
        create: { alertaId: a.id, sismoId: sismo.id },
      });
    }
  }
}
