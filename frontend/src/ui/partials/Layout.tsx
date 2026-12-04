import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../data/hooks/useAuth';
import { USE_MOCK } from '../../data/services/api';
import { Logo } from '../components/Logo';
import styles from './Layout.module.css';

const links = [
  { para: '/', texto: 'Mapa' },
  { para: '/sismos', texto: 'Lista' },
  { para: '/estatisticas', texto: 'Estatísticas' },
];

/** Layout fixo (cabecalho + rodape). As paginas sao renderizadas no <Outlet />. */
export function Layout() {
  const { usuario, sair } = useAuth();
  const { pathname } = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const primeiraRenderizacao = useRef(true);

  // A cada troca de pagina: fecha o menu e leva o foco para o conteudo,
  // para que leitores de tela anunciem a nova pagina (em uma SPA o navegador nao faz isso).
  useEffect(() => {
    setMenuAberto(false);
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }
    mainRef.current?.focus();
    window.scrollTo(0, 0);
  }, [pathname]);

  // Esc fecha o menu
  useEffect(() => {
    if (!menuAberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && setMenuAberto(false);
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [menuAberto]);

  const classe = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.ativo}` : styles.link);

  return (
    <>
      <a className={styles.pular} href="#conteudo">Pular para o conteúdo</a>

      <header className={styles.cabecalho}>
        <div className={styles.interno}>
          <NavLink to="/" className={styles.marca} aria-label="Mesotecto, página inicial">
            <Logo />
          </NavLink>

          <button
            type="button"
            className={styles.botaoMenu}
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            onClick={() => setMenuAberto((a) => !a)}
          >
            {menuAberto ? 'Fechar' : 'Menu'}
          </button>

          <nav id="menu-principal" aria-label="Principal" className={styles.nav} data-aberto={menuAberto}>
            {links.map((l) => (
              <NavLink key={l.para} to={l.para} end className={classe}>{l.texto}</NavLink>
            ))}
            <span className={styles.separador} aria-hidden="true" />
            {usuario ? (
              <>
                <NavLink to="/conta" className={classe}>Minha conta</NavLink>
                <button type="button" className={styles.link} onClick={sair}>Sair</button>
              </>
            ) : (
              <NavLink to="/login" className={classe}>Entrar</NavLink>
            )}
          </nav>
        </div>
      </header>

      {USE_MOCK && (
        <p className={styles.aviso} role="note">
          <strong>Modo de desenvolvimento.</strong> Os sismos exibidos são dados de exemplo, não eventos reais.
        </p>
      )}

      <main id="conteudo" ref={mainRef} tabIndex={-1} className={styles.conteudo}>
        <Outlet />
      </main>

      <footer className={styles.rodape}>
        <div className={styles.interno}>
          <p>
            <span className={styles.rodapeMarca}>Mesotecto</span> · Dados sísmicos do{' '}
            <a href="https://earthquake.usgs.gov/" target="_blank" rel="noreferrer">USGS</a>
            {' · '}Mapas © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>
          </p>
          <p>Projeto acadêmico. Em situações de risco, siga as orientações da Defesa Civil.</p>
        </div>
      </footer>
    </>
  );
}
