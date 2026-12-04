import { describe, expect, it } from 'vitest';
import { traduzirLocal } from './traducao';

describe('traduzirLocal', () => {
  it.each([
    ['85 km E of Hachinohe, Japan', '85 km a L de Hachinohe, Japão'],
    ['west of Macquarie Island', 'a oeste da Ilha Macquarie'],
    ['south of the Fiji Islands', 'ao sul das Ilhas Fiji'],
    ['southeast of Easter Island', 'a sudeste da Ilha de Páscoa'],
    ['12 km NW of Ridgecrest, CA', '12 km a NO de Ridgecrest, Califórnia'],
    ['40 km SW of Ovalle, Chile', '40 km a SO de Ovalle, Chile'],
    ['120 km SSE of Kokopo, Papua New Guinea', '120 km a SSE de Kokopo, Papua-Nova Guiné'],
    ['western Turkey', 'oeste da Turquia'],
    ['central Peru', 'centro do Peru'],
    ['Central Italy', 'Itália central'],
    ['Tonga Islands region', 'região das Ilhas Tonga'],
    ['Fiji region', 'região de Fiji'],
    ['Kuril Islands, Russia', 'Ilhas Curilas, Rússia'],
    ['Mid-Atlantic Ridge', 'Dorsal Mesoatlântica'],
    ['off the east coast of Honshu, Japan', 'ao largo da costa leste de Honshu, Japão'],
    ['near the coast of Ecuador', 'próximo à costa do Equador'],
    ['Lugar Desconhecido', 'Lugar Desconhecido'],
  ])('%s', (entrada, esperado) => {
    expect(traduzirLocal(entrada)).toBe(esperado);
  });

  it('trata local vazio', () => {
    expect(traduzirLocal(null)).toBe('Local desconhecido');
  });
});
