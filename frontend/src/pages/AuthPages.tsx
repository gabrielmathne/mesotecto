import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../data/hooks/useAuth';
import { useTituloPagina } from '../data/hooks/useTituloPagina';
import { CabecalhoPagina } from '../ui/components/CabecalhoPagina';
import { MensagemErro } from '../ui/components/Estados';
import styles from './Paginas.module.css';

/** Formulario compartilhado por login e cadastro. */
function FormularioAuth({ modo }: { modo: 'login' | 'cadastro' }) {
  const ehCadastro = modo === 'cadastro';
  useTituloPagina(ehCadastro ? 'Criar conta' : 'Entrar');
  const { entrar, cadastrar } = useAuth();
  const navegar = useNavigate();
  const destino = (useLocation().state as { de?: string } | null)?.de ?? '/conta';
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      if (ehCadastro) await cadastrar(nome, email, senha);
      else await entrar(email, senha);
      navegar(destino, { replace: true });
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <CabecalhoPagina
        titulo={ehCadastro ? 'Criar conta' : 'Entrar'}
        descricao={
          ehCadastro
            ? 'Com uma conta você salva sismos favoritos e recebe alertas para as regiões que acompanha.'
            : 'Acesse seus alertas, notificações e sismos favoritos.'
        }
      />
      <form className={styles.formulario} onSubmit={enviar} noValidate={false}>
        {erro && <MensagemErro mensagem={erro} />}
        {ehCadastro && (
          <label className="campo">
            Nome
            <input value={nome} onChange={(e) => setNome(e.target.value)} required minLength={2} autoComplete="name" />
          </label>
        )}
        <label className="campo">
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label className="campo">
          Senha
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            minLength={ehCadastro ? 8 : undefined}
            autoComplete={ehCadastro ? 'new-password' : 'current-password'}
            aria-describedby={ehCadastro ? 'ajuda-senha' : undefined}
          />
          {ehCadastro && <span id="ajuda-senha" className="campo-ajuda">Use pelo menos 8 caracteres.</span>}
        </label>
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? 'Aguarde…' : ehCadastro ? 'Criar conta' : 'Entrar'}
        </button>
        <p>
          {ehCadastro
            ? <>Já tem conta? <Link to="/login">Entrar</Link></>
            : <>Ainda não tem conta? <Link to="/cadastro">Criar conta</Link></>}
        </p>
      </form>
    </>
  );
}

export const LoginPage = () => <FormularioAuth modo="login" />;
export const CadastroPage = () => <FormularioAuth modo="cadastro" />;

export function NaoEncontradoPage() {
  useTituloPagina('Página não encontrada');
  return (
    <CabecalhoPagina
      titulo="Página não encontrada"
      descricao={<>O endereço pode ter mudado. <Link to="/">Voltar para o mapa</Link>.</>}
    />
  );
}
