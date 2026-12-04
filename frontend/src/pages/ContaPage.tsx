import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Alerta, Favorito, Notificacao, NovoAlerta, Regiao } from '../data/@types';
import { useAuth } from '../data/hooks/useAuth';
import { useTituloPagina } from '../data/hooks/useTituloPagina';
import * as conta from '../data/services/conta.service';
import { listarRegioes } from '../data/services/sismos.service';
import { formatarDataHora, formatarMagnitude } from '../data/utils/sismos';
import { CabecalhoPagina, Secao } from '../ui/components/CabecalhoPagina';
import { Carregando, MensagemErro, MensagemSucesso, Vazio } from '../ui/components/Estados';
import styles from './Paginas.module.css';

export function ContaPage() {
  useTituloPagina('Minha conta');
  const { usuario } = useAuth();
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [regioes, setRegioes] = useState<Regiao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([conta.listarFavoritos(), conta.listarAlertas(), conta.listarNotificacoes(), listarRegioes()])
      .then(([f, a, n, r]) => {
        setFavoritos(f);
        setAlertas(a);
        setNotificacoes(n);
        setRegioes(r);
      })
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  // Executa uma acao e mostra o resultado (sucesso ou erro).
  // Atualizacoes imutaveis: sempre um novo array, nunca alterar o anterior.
  const executar = async (acao: () => Promise<void>, mensagemSucesso: string) => {
    setErro(null);
    setSucesso(null);
    try {
      await acao();
      setSucesso(mensagemSucesso);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const removerFavorito = (fav: Favorito) =>
    executar(async () => {
      await conta.removerFavorito(fav);
      setFavoritos((lista) => lista.filter((f) => f.id !== fav.id));
    }, 'Favorito removido.');

  const alternarAlerta = (a: Alerta) =>
    executar(async () => {
      const atualizado = await conta.alternarAlerta(a);
      setAlertas((lista) => lista.map((x) => (x.id === a.id ? { ...x, ativo: atualizado.ativo } : x)));
    }, a.ativo ? 'Alerta pausado.' : 'Alerta reativado.');

  const removerAlerta = (id: number) =>
    executar(async () => {
      await conta.removerAlerta(id);
      setAlertas((lista) => lista.filter((x) => x.id !== id));
    }, 'Alerta excluído.');

  const nomeRegiao = (a: Alerta) =>
    a.regiao?.nome ?? regioes.find((r) => r.id === a.regiaoId)?.nome ??
    `raio de ${a.raioKm} km em torno de (${a.latitude?.toFixed(2)}, ${a.longitude?.toFixed(2)})`;

  const naoLidas = notificacoes.filter((n) => !n.lida).length;

  return (
    <>
      <CabecalhoPagina
        titulo="Minha conta"
        descricao={`Olá, ${usuario?.nome}. Aqui ficam seus alertas, as notificações recebidas e os sismos que você salvou.`}
      />

      {erro && <MensagemErro mensagem={erro} />}
      {sucesso && <MensagemSucesso>{sucesso}</MensagemSucesso>}
      {carregando && <Carregando />}

      <Secao titulo="Alertas" id="t-alertas">
        <p>Receba uma notificação quando ocorrer um sismo acima da magnitude escolhida em uma região.</p>
        <NovoAlertaForm
          regioes={regioes}
          onCriar={(novo) => executar(async () => {
            const criado = await conta.criarAlerta(novo);
            setAlertas((lista) => [criado, ...lista]);
          }, 'Alerta criado.')}
        />
        {!carregando && alertas.length === 0 ? (
          <Vazio titulo="Nenhum alerta ainda">Use o formulário acima para criar o primeiro.</Vazio>
        ) : (
          <ul className={styles.lista}>
            {alertas.map((a) => (
              <li key={a.id}>
                <span>
                  Magnitude <strong className="numero">{formatarMagnitude(a.magnitudeMin)}</strong> ou mais em {nomeRegiao(a)}
                  {!a.ativo && <span className={`${styles.etiqueta} ${styles.etiquetaPausado}`}>Pausado</span>}
                </span>
                <span className={styles.listaAcoes}>
                  <button type="button" className="botao-texto" onClick={() => alternarAlerta(a)}>
                    {a.ativo ? 'Pausar' : 'Reativar'}
                  </button>
                  <button type="button" className="botao-texto" onClick={() => removerAlerta(a.id)}>
                    Excluir
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Secao>

      <Secao
        titulo="Notificações"
        id="t-notif"
        acao={naoLidas > 0 && <span className={`${styles.etiqueta} ${styles.etiquetaNova}`}>{naoLidas} nova(s)</span>}
      >
        {!carregando && notificacoes.length === 0 ? (
          <Vazio titulo="Nenhuma notificação">Elas aparecem aqui quando um sismo atende a um dos seus alertas.</Vazio>
        ) : (
          <ul className={styles.lista}>
            {notificacoes.map((n) => (
              <li key={n.id}>
                <span>
                  {n.sismo ? (
                    <Link to={`/sismos/${n.sismoId}`}>M {formatarMagnitude(n.sismo.magnitude)} · {n.sismo.local}</Link>
                  ) : `Sismo nº ${n.sismoId}`}
                  {!n.lida && <span className={`${styles.etiqueta} ${styles.etiquetaNova}`}>Nova</span>}
                </span>
                <small>{formatarDataHora(n.criadoEm)}</small>
              </li>
            ))}
          </ul>
        )}
      </Secao>

      <Secao titulo="Sismos favoritos" id="t-fav">
        {!carregando && favoritos.length === 0 ? (
          <Vazio titulo="Nenhum favorito">Abra um sismo e use o botão “Salvar nos favoritos”.</Vazio>
        ) : (
          <ul className={styles.lista}>
            {favoritos.map((f) => (
              <li key={f.id}>
                <Link to={`/sismos/${f.sismoId}`}>
                  {f.sismo ? `M ${formatarMagnitude(f.sismo.magnitude)} · ${f.sismo.local}` : `Sismo nº ${f.sismoId}`}
                </Link>
                <button type="button" className="botao-texto" onClick={() => removerFavorito(f)}>Remover</button>
              </li>
            ))}
          </ul>
        )}
      </Secao>
    </>
  );
}

/** Componente filho controlado: avisa o pai via callback onCriar. */
function NovoAlertaForm({ regioes, onCriar }: { regioes: Regiao[]; onCriar: (n: NovoAlerta) => Promise<void> }) {
  const [tipo, setTipo] = useState<'regiao' | 'ponto'>('regiao');
  const [regiaoId, setRegiaoId] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [raioKm, setRaioKm] = useState('500');
  const [magnitudeMin, setMagnitudeMin] = useState('4.5');

  async function enviar(e: FormEvent) {
    e.preventDefault();
    await onCriar(
      tipo === 'regiao'
        ? { regiaoId: Number(regiaoId), magnitudeMin: Number(magnitudeMin) }
        : { latitude: Number(latitude), longitude: Number(longitude), raioKm: Number(raioKm), magnitudeMin: Number(magnitudeMin) },
    );
  }

  return (
    <form onSubmit={enviar} aria-label="Novo alerta">
      <div className={styles.campos}>
        <label className="campo">
          Onde
          <select value={tipo} onChange={(e) => setTipo(e.target.value as 'regiao' | 'ponto')}>
            <option value="regiao">Região cadastrada</option>
            <option value="ponto">Ponto e raio</option>
          </select>
        </label>
        {tipo === 'regiao' ? (
          <label className="campo">
            Região
            <select value={regiaoId} onChange={(e) => setRegiaoId(e.target.value)} required>
              <option value="">Selecione…</option>
              {regioes.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
            </select>
          </label>
        ) : (
          <>
            <label className="campo">Latitude<input type="number" step="any" min={-90} max={90} value={latitude} onChange={(e) => setLatitude(e.target.value)} required /></label>
            <label className="campo">Longitude<input type="number" step="any" min={-180} max={180} value={longitude} onChange={(e) => setLongitude(e.target.value)} required /></label>
            <label className="campo">Raio (km)<input type="number" min={1} value={raioKm} onChange={(e) => setRaioKm(e.target.value)} required /></label>
          </>
        )}
        <label className="campo">
          Magnitude mínima
          <input type="number" step="0.1" min={0} max={10} value={magnitudeMin} onChange={(e) => setMagnitudeMin(e.target.value)} required />
        </label>
      </div>
      <button type="submit" className="botao">Criar alerta</button>
    </form>
  );
}
