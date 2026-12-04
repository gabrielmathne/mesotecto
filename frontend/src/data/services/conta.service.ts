// Recursos do usuario autenticado: favoritos, alertas e notificacoes.
// No json-server usamos _expand para trazer o objeto relacionado, como o "include" do Prisma.
import type { Alerta, Favorito, Notificacao, NovoAlerta, RespostaAuth, Sismo } from '../@types';
import { request, USE_MOCK } from './api';
import { sismoEmPortugues } from './sismos.service';

/** Traduz o sismo incluido em favoritos/notificacoes. */
const comSismoPt = <T extends { sismo?: Sismo }>(itens: T[]) =>
  itens.map((i) => (i.sismo ? { ...i, sismo: sismoEmPortugues(i.sismo) } : i));

// ---------- autenticacao ----------
function usuarioMock(email: string, nome?: string): RespostaAuth {
  // Fase 1: json-server nao tem autenticacao, entao simulamos uma sessao local.
  return { token: 'token-mock', usuario: { id: 1, nome: nome ?? email.split('@')[0], email, perfil: 'USUARIO' } };
}

export const login = async (email: string, senha: string) =>
  USE_MOCK ? usuarioMock(email) : request<RespostaAuth>('/auth/login', { method: 'POST', body: { email, senha } });

export const registrar = async (nome: string, email: string, senha: string) =>
  USE_MOCK
    ? usuarioMock(email, nome)
    : request<RespostaAuth>('/auth/registrar', { method: 'POST', body: { nome, email, senha } });

// ---------- favoritos ----------
export const listarFavoritos = async () =>
  comSismoPt(await request<Favorito[]>('/favoritos', { params: USE_MOCK ? { _expand: 'sismo' } : {} }));

export const adicionarFavorito = (sismoId: number) =>
  request<Favorito>('/favoritos', { method: 'POST', body: { sismoId } });

export const removerFavorito = (fav: Favorito) =>
  // API real remove pelo sismoId; json-server pelo id do registro
  request<void>(`/favoritos/${USE_MOCK ? fav.id : fav.sismoId}`, { method: 'DELETE' });

// ---------- alertas ----------
export const listarAlertas = () =>
  request<Alerta[]>('/alertas', { params: USE_MOCK ? { _expand: 'regiao' } : {} });

export const criarAlerta = (novo: NovoAlerta) =>
  request<Alerta>('/alertas', {
    method: 'POST',
    body: USE_MOCK ? { regiaoId: null, latitude: null, longitude: null, raioKm: null, ...novo, ativo: true } : novo,
  });

export const alternarAlerta = (a: Alerta) =>
  USE_MOCK
    ? request<Alerta>(`/alertas/${a.id}`, { method: 'PATCH', body: { ativo: !a.ativo } })
    : request<Alerta>(`/alertas/${a.id}/alternar`, { method: 'PATCH' });

export const removerAlerta = (id: number) => request<void>(`/alertas/${id}`, { method: 'DELETE' });

// ---------- notificacoes ----------
export const listarNotificacoes = async () =>
  comSismoPt(await request<Notificacao[]>('/notificacoes', { params: USE_MOCK ? { _expand: 'sismo' } : {} }));
