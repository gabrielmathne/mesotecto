import type { Estatisticas, FiltroSismos, Paginado, Regiao, Sismo } from '../@types';
import { calcularEstatisticas } from '../utils/sismos';
import { traduzirLocal } from '../utils/traducao';
import { request, USE_MOCK } from './api';

/** Traduz o nome do local do USGS para portugues assim que o dado chega. */
export const sismoEmPortugues = (s: Sismo): Sismo => ({ ...s, local: traduzirLocal(s.local) });

/**
 * Lista sismos com filtros.
 * - API real: GET /sismos?magMin=..&dias=..  -> { dados, total, pagina, limite }
 * - json-server: traduz os filtros para a sintaxe dele (magnitude_gte, _sort...) e devolve um array.
 *   No mock o filtro "dias" e ignorado, pois o db.json tem datas fixas.
 */
export async function listarSismos(filtro: FiltroSismos, signal?: AbortSignal): Promise<Paginado<Sismo>> {
  if (!USE_MOCK) {
    const r = await request<Paginado<Sismo>>('/sismos', { params: { ...filtro, limite: 500 }, signal });
    return { ...r, dados: r.dados.map(sismoEmPortugues) };
  }

  let caixa: Regiao | undefined;
  if (filtro.regiaoId) caixa = await request<Regiao>(`/regioes/${filtro.regiaoId}`, { signal });

  const dados = await request<Sismo[]>('/sismos', {
    signal,
    params: {
      _sort: 'dataHora',
      _order: 'desc',
      magnitude_gte: filtro.magMin,
      magnitude_lte: filtro.magMax,
      profundidadeKm_lte: filtro.profMax,
      tsunami: filtro.tsunami ? true : undefined,
      latitude_gte: caixa?.latMin,
      latitude_lte: caixa?.latMax,
      longitude_gte: caixa?.lonMin,
      longitude_lte: caixa?.lonMax,
    },
  });
  return { dados: dados.map(sismoEmPortugues), total: dados.length, pagina: 1, limite: dados.length };
}

export const buscarSismo = async (id: number, signal?: AbortSignal) =>
  sismoEmPortugues(await request<Sismo>(`/sismos/${id}`, { signal }));

export async function buscarEstatisticas(filtro: FiltroSismos, signal?: AbortSignal): Promise<Estatisticas> {
  if (!USE_MOCK) {
    const e = await request<Estatisticas>('/sismos/estatisticas', { params: { ...filtro }, signal });
    return { ...e, topLocais: e.topLocais.map((l) => ({ ...l, local: traduzirLocal(l.local) })) };
  }
  const { dados } = await listarSismos(filtro, signal);
  return calcularEstatisticas(dados);
}

export const listarRegioes = () => request<Regiao[]>('/regioes', { params: USE_MOCK ? { _sort: 'nome' } : {} });
