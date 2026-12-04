import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { FiltroSismosDto } from './filtro-sismos.dto';

const DIA_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class SismosService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(f: FiltroSismosDto) {
    const where = await this.montarFiltro(f);
    const pagina = f.pagina ?? 1;
    const limite = f.limite ?? 100;
    const [dados, total] = await this.prisma.$transaction([
      this.prisma.sismo.findMany({
        where,
        orderBy: { dataHora: 'desc' },
        skip: (pagina - 1) * limite,
        take: limite,
      }),
      this.prisma.sismo.count({ where }),
    ]);
    return { dados, total, pagina, limite };
  }

  async detalhe(id: number) {
    const sismo = await this.prisma.sismo.findUnique({ where: { id } });
    if (!sismo) throw new NotFoundException('Sismo nao encontrado');
    return sismo;
  }

  /** Dados agregados para os graficos da pagina de estatisticas. */
  async estatisticas(f: FiltroSismosDto) {
    const where = await this.montarFiltro(f);
    const sismos = await this.prisma.sismo.findMany({
      where,
      select: { magnitude: true, dataHora: true, local: true },
    });

    const porDia = new Map<string, number>();
    const faixas = { '< 3': 0, '3 – 3.9': 0, '4 – 4.9': 0, '5 – 5.9': 0, '6 – 6.9': 0, '≥ 7': 0 };
    const porLocal = new Map<string, number>();

    for (const s of sismos) {
      const dia = s.dataHora.toISOString().slice(0, 10);
      porDia.set(dia, (porDia.get(dia) ?? 0) + 1);

      const m = s.magnitude;
      if (m < 3) faixas['< 3']++;
      else if (m < 4) faixas['3 – 3.9']++;
      else if (m < 5) faixas['4 – 4.9']++;
      else if (m < 6) faixas['5 – 5.9']++;
      else if (m < 7) faixas['6 – 6.9']++;
      else faixas['≥ 7']++;

      // "10 km SW of Tokyo, Japan" -> "Japan"
      const area = s.local.split(',').pop()?.trim() || s.local;
      porLocal.set(area, (porLocal.get(area) ?? 0) + 1);
    }

    return {
      total: sismos.length,
      magnitudeMaxima: sismos.reduce((max, s) => Math.max(max, s.magnitude), 0),
      porDia: [...porDia].sort(([a], [b]) => a.localeCompare(b)).map(([dia, quantidade]) => ({ dia, quantidade })),
      porFaixa: Object.entries(faixas).map(([faixa, quantidade]) => ({ faixa, quantidade })),
      topLocais: [...porLocal]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([local, quantidade]) => ({ local, quantidade })),
    };
  }

  private async montarFiltro(f: FiltroSismosDto): Promise<Prisma.SismoWhereInput> {
    const where: Prisma.SismoWhereInput = {
      dataHora: { gte: new Date(Date.now() - (f.dias ?? 7) * DIA_MS) },
    };
    if (f.magMin !== undefined || f.magMax !== undefined) {
      where.magnitude = { gte: f.magMin, lte: f.magMax };
    }
    if (f.profMax !== undefined) where.profundidadeKm = { lte: f.profMax };
    if (f.tsunami) where.tsunami = true;
    if (f.regiaoId) {
      const r = await this.prisma.regiao.findUnique({ where: { id: f.regiaoId } });
      if (!r) throw new NotFoundException('Regiao nao encontrada');
      where.latitude = { gte: r.latMin, lte: r.latMax };
      where.longitude = { gte: r.lonMin, lte: r.lonMax };
    }
    return where;
  }
}
