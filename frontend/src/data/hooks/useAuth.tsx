import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { RespostaAuth, Usuario } from '../@types';
import { tokenStorage } from '../services/api';
import * as conta from '../services/conta.service';

const CHAVE_USUARIO = 'sismowatch.usuario';

interface AuthContexto {
  usuario: Usuario | null;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<void>;
  sair: () => void;
}

const Contexto = createContext<AuthContexto | null>(null);

/** Guarda o usuario logado e disponibiliza login/logout para toda a arvore (Context API). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const salvo = sessionStorage.getItem(CHAVE_USUARIO);
    return salvo && tokenStorage.obter() ? (JSON.parse(salvo) as Usuario) : null;
  });

  const aplicar = useCallback(({ token, usuario }: RespostaAuth) => {
    tokenStorage.salvar(token);
    sessionStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
    setUsuario(usuario);
  }, []);

  const valor = useMemo<AuthContexto>(
    () => ({
      usuario,
      entrar: async (email, senha) => aplicar(await conta.login(email, senha)),
      cadastrar: async (nome, email, senha) => aplicar(await conta.registrar(nome, email, senha)),
      sair: () => {
        tokenStorage.limpar();
        sessionStorage.removeItem(CHAVE_USUARIO);
        setUsuario(null);
      },
    }),
    [usuario, aplicar],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
