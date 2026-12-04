import { dentroDaCaixa, distanciaKm } from './geo';

describe('geo', () => {
  it('calcula a distancia Brasilia -> Sao Paulo (~870 km)', () => {
    const d = distanciaKm(-15.79, -47.88, -23.55, -46.63);
    expect(d).toBeGreaterThan(850);
    expect(d).toBeLessThan(890);
  });

  it('distancia de um ponto para ele mesmo e zero', () => {
    expect(distanciaKm(10, 20, 10, 20)).toBe(0);
  });

  it('verifica se um ponto esta dentro da caixa', () => {
    const brasil = { latMin: -34, latMax: 5.5, lonMin: -74, lonMax: -34 };
    expect(dentroDaCaixa(-15.79, -47.88, brasil)).toBe(true);
    expect(dentroDaCaixa(35.68, 139.69, brasil)).toBe(false);
  });
});
