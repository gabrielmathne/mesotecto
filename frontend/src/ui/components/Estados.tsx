import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../data/hooks/useAuth';
import styles from './Estados.module.css';

// Estados de interface: carregando, vazio, erro e sucesso.
// Cada estado tem texto + icone, nunca apenas cor.

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return (
    <p className={styles.carregando} role="status" aria-live="polite">
      <span className={styles.barra} aria-hidden="true" />
      {texto}
    </p>
  );
}

export function Vazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className={styles.vazio}>
      <p className={styles.vazioTitulo}>{titulo}</p>
      {children && <p>{children}</p>}
    </div>
  );
}

export function MensagemErro({ mensagem, onTentarNovamente }: { mensagem: string; onTentarNovamente?: () => void }) {
  return (
    <div className={`${styles.aviso} ${styles.erro}`} role="alert">
      <span className={styles.icone} aria-hidden="true">!</span>
      <div>
        <p><strong>Algo deu errado.</strong> {mensagem}</p>
        {onTentarNovamente && (
          <button type="button" className="botao botao-secundario" onClick={onTentarNovamente}>Tentar novamente</button>
        )}
      </div>
    </div>
  );
}

export function MensagemSucesso({ children }: { children: ReactNode }) {
  return (
    <div className={`${styles.aviso} ${styles.sucesso}`} role="status">
      <span className={styles.icone} aria-hidden="true">✓</span>
      <p>{children}</p>
    </div>
  );
}

/** Protege rotas que exigem login; redireciona para /login guardando a origem. */
export function RotaPrivada({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const local = useLocation();
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  return <>{children}</>;
}
