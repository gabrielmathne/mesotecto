import type { ReactNode } from 'react';
import styles from './CardResumo.module.css';

interface Props {
  titulo: string;
  valor: ReactNode;
  /** Informacao de apoio abaixo do valor (props.children) */
  children?: ReactNode;
}

/** Indicador: rotulo, numero em destaque e linha de apoio. */
export function CardResumo({ titulo, valor, children }: Props) {
  return (
    <div className={styles.indicador}>
      <p className={styles.rotulo}>{titulo}</p>
      <p className={`${styles.valor} numero`}>{valor}</p>
      {children && <p className={styles.apoio}>{children}</p>}
    </div>
  );
}

/** Faixa de indicadores separados por fios verticais. */
export function GradeCards({ children, rotulo = 'Resumo' }: { children: ReactNode; rotulo?: string }) {
  return (
    <div className={styles.grade} role="group" aria-label={rotulo}>
      {children}
    </div>
  );
}
