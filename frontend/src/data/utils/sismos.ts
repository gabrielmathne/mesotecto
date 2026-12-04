import type { Estatisticas, Sismo } from '../@types';

const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export const formatarDataHora = (iso: string) => fmtDataHora.format(new Date(iso));

export const formatarMagnitude = (m: number) => m.toFixed(1).replace('.', ',');

/** Classificacao descritiva usual da magnitude. */
export function classificarMagnitude(m: number): string {
  if (m < 3) return 'Microssismo';
  if (m < 4) return 'Muito leve';
  if (m < 5) return 'Leve';
  if (m < 6) return 'Moderado';
  if (m < 7) return 'Forte';
  if (m < 8) return 'Maior';
  return 'Grande';
}

/** Cor do marcador por faixa de magnitude (escala sequencial amarelo -> vermelho escuro). */
export function corMagnitude(m: number): string {
  if (m < 3) return '#facc15';
  if (m < 4) return '#fb923c';
  if (m < 5) return '#f97316';
  if (m < 6) return '#ef4444';
  if (m < 7) return '#b91c1c';
  return '#7f1d1d';
}

/** Cor do texto sobre o fundo de corMagnitude, mantendo contraste AA. */
export const textoMagnitude = (m: number) => (m >= 6 ? '#ffffff' : '#1c1007');

/** Raio do circulo no mapa (px): cresce com a magnitude. */
export const raioMarcador = (m: number) => Math.max(4, m * m * 0.9);

/** "10 km SW of Tokyo, Japan" -> "Japan" */
export const areaDoLocal = (local: string) => local.split(',').pop()?.trim() || local;

/** Mesmo calculo do endpoint /sismos/estatisticas, usado no modo mock (json-server). */
export function calcularEstatisticas(sismos: Sismo[]): Estatisticas {
  const porDia = new Map<string, number>();
  const faixas: Record<string, number> = { '< 3': 0, '3 – 3.9': 0, '4 – 4.9': 0, '5 – 5.9': 0, '6 – 6.9': 0, '≥ 7': 0 };
  const porLocal = new Map<string, number>();
  const chaves = Object.keys(faixas);

  for (const s of sismos) {
    const dia = s.dataHora.slice(0, 10);
    porDia.set(dia, (porDia.get(dia) ?? 0) + 1);
    const i = s.magnitude < 3 ? 0 : Math.min(5, Math.floor(s.magnitude) - 2);
    faixas[chaves[i]]++;
    const area = areaDoLocal(s.local);
    porLocal.set(area, (porLocal.get(area) ?? 0) + 1);
  }

  return {
    total: sismos.length,
    magnitudeMaxima: sismos.reduce((max, s) => Math.max(max, s.magnitude), 0),
    porDia: [...porDia].sort(([a], [b]) => a.localeCompare(b)).map(([dia, quantidade]) => ({ dia, quantidade })),
    porFaixa: Object.entries(faixas).map(([faixa, quantidade]) => ({ faixa, quantidade })),
    topLocais: [...porLocal].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([local, quantidade]) => ({ local, quantidade })),
  };
}
