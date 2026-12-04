import type { ReactNode } from 'react';
import styles from './CabecalhoPagina.module.css';

interface Props {
  titulo: string;
  /** Linha curta que explica a funcao da tela */
  descricao?: ReactNode;
  /** Conteudo alinhado a direita (status, acao principal) */
  lateral?: ReactNode;
  /** Link de volta, acima do titulo */
  voltar?: ReactNode;
}

/** Abertura padrao de todas as telas: titulo serifado, descricao e fio fino. */
export function CabecalhoPagina({ titulo, descricao, lateral, voltar }: Props) {
  return (
    <header className={styles.cabecalho}>
      {voltar && <div className={styles.voltar}>{voltar}</div>}
      <div className={styles.linha}>
        <div>
          <h1>{titulo}</h1>
          {descricao && <p className={styles.descricao}>{descricao}</p>}
        </div>
        {lateral && <div className={styles.lateral}>{lateral}</div>}
      </div>
    </header>
  );
}

/** Secao com titulo e fio superior, para agrupar conteudo relacionado. */
export function Secao({ titulo, id, children, acao }: { titulo: string; id: string; children: ReactNode; acao?: ReactNode }) {
  return (
    <section className={styles.secao} aria-labelledby={id}>
      <div className={styles.secaoTopo}>
        <h2 id={id}>{titulo}</h2>
        {acao}
      </div>
      {children}
    </section>
  );
}
