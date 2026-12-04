import { useEffect } from 'react';

/** Atualiza o <title> da aba: cada pagina da SPA tem um titulo proprio (WCAG 2.4.2). */
export function useTituloPagina(titulo: string) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · Mesotecto` : 'Mesotecto';
  }, [titulo]);
}
