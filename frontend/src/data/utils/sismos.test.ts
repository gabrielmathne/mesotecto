import { describe, expect, it } from 'vitest';
import type { Sismo } from '../@types';
import { areaDoLocal, calcularEstatisticas, classificarMagnitude, formatarMagnitude } from './sismos';

const sismo = (magnitude: number, local: string, dataHora: string): Sismo => ({
  id: Math.random(), usgsId: 'x', magnitude, tipoMagnitude: 'mb', local,
  latitude: 0, longitude: 0, profundidadeKm: 10, dataHora, tsunami: false, url: null,
});

describe('utils de sismos', () => {
  it('formata a magnitude com virgula', () => {
    expect(formatarMagnitude(4.567)).toBe('4,6');
  });

  it('classifica a magnitude', () => {
    expect(classificarMagnitude(2.1)).toBe('Microssismo');
    expect(classificarMagnitude(5.5)).toBe('Moderado');
    expect(classificarMagnitude(8.2)).toBe('Grande');
  });

  it('extrai a area do local', () => {
    expect(areaDoLocal('10 km SW of Tokyo, Japan')).toBe('Japan');
    expect(areaDoLocal('Mid-Atlantic Ridge')).toBe('Mid-Atlantic Ridge');
  });

  it('calcula estatisticas', () => {
    const e = calcularEstatisticas([
      sismo(2.5, 'A, Chile', '2026-12-01T10:00:00Z'),
      sismo(4.2, 'B, Chile', '2026-12-01T12:00:00Z'),
      sismo(7.1, 'C, Japan', '2026-12-02T08:00:00Z'),
    ]);
    expect(e.total).toBe(3);
    expect(e.magnitudeMaxima).toBe(7.1);
    expect(e.porDia).toEqual([
      { dia: '2026-12-01', quantidade: 2 },
      { dia: '2026-12-02', quantidade: 1 },
    ]);
    expect(e.porFaixa.find((f) => f.faixa === '≥ 7')?.quantidade).toBe(1);
    expect(e.topLocais[0]).toEqual({ local: 'Chile', quantidade: 2 });
  });
});
