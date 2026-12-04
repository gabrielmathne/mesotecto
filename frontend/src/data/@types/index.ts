// Tipos compartilhados (espelham as respostas da API NestJS / db.json do json-server)

export interface Sismo {
  id: number;
  usgsId: string;
  magnitude: number;
  tipoMagnitude: string | null;
  local: string;
  latitude: number;
  longitude: number;
  profundidadeKm: number;
  dataHora: string; // ISO 8601 (UTC)
  tsunami: boolean;
  url: string | null;
}

export interface Paginado<T> {
  dados: T[];
  total: number;
  pagina: number;
  limite: number;
}

export interface FiltroSismos {
  magMin?: number;
  magMax?: number;
  profMax?: number;
  dias?: number;
  regiaoId?: number;
  tsunami?: boolean;
}

export interface Estatisticas {
  total: number;
  magnitudeMaxima: number;
  porDia: { dia: string; quantidade: number }[];
  porFaixa: { faixa: string; quantidade: number }[];
  topLocais: { local: string; quantidade: number }[];
}

export interface Regiao {
  id: number;
  nome: string;
  descricao: string | null;
  latMin: number;
  latMax: number;
  lonMin: number;
  lonMax: number;
}

export type Perfil = 'USUARIO' | 'ADMIN';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
}

export interface RespostaAuth {
  token: string;
  usuario: Usuario;
}

export interface Alerta {
  id: number;
  regiaoId: number | null;
  regiao?: Regiao | null;
  latitude: number | null;
  longitude: number | null;
  raioKm: number | null;
  magnitudeMin: number;
  ativo: boolean;
}

export interface NovoAlerta {
  regiaoId?: number;
  latitude?: number;
  longitude?: number;
  raioKm?: number;
  magnitudeMin: number;
}

export interface Favorito {
  id: number;
  sismoId: number;
  anotacao?: string | null;
  sismo?: Sismo;
}

export interface Notificacao {
  id: number;
  sismoId: number;
  lida: boolean;
  criadoEm: string;
  sismo?: Sismo;
}
