import { useCallback, useEffect, useState } from 'react';

interface Estado<T> {
  dados: T | null;
  carregando: boolean;
  erro: string | null;
}

/**
 * Executa uma funcao assincrona quando as dependencias mudam (useEffect),
 * cancelando a requisicao anterior. Opcionalmente repete a cada N ms.
 */
export function useRequisicao<T>(
  buscar: (signal: AbortSignal) => Promise<T>,
  deps: unknown[],
  atualizarACadaMs?: number,
) {
  const [estado, setEstado] = useState<Estado<T>>({ dados: null, carregando: true, erro: null });
  const [versao, setVersao] = useState(0);
  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  useEffect(() => {
    const controle = new AbortController();
    setEstado((e) => ({ ...e, carregando: true, erro: null }));
    buscar(controle.signal)
      .then((dados) => setEstado({ dados, carregando: false, erro: null }))
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setEstado((s) => ({ ...s, carregando: false, erro: e.message }));
      });
    return () => controle.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, versao]);

  useEffect(() => {
    if (!atualizarACadaMs) return;
    const id = setInterval(recarregar, atualizarACadaMs);
    return () => clearInterval(id); // limpa o timer ao desmontar
  }, [atualizarACadaMs, recarregar]);

  return { ...estado, recarregar };
}
