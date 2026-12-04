import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Favorito } from '../data/@types';
import { useAuth } from '../data/hooks/useAuth';
import { useRequisicao } from '../data/hooks/useRequisicao';
import { useTituloPagina } from '../data/hooks/useTituloPagina';
import { adicionarFavorito, listarFavoritos, removerFavorito } from '../data/services/conta.service';
import { buscarSismo } from '../data/services/sismos.service';
import { classificarMagnitude, formatarMagnitude } from '../data/utils/sismos';
import { CabecalhoPagina } from '../ui/components/CabecalhoPagina';
import { CardResumo, GradeCards } from '../ui/components/CardResumo';
import { Carregando, MensagemErro, MensagemSucesso } from '../ui/components/Estados';
import { MapaSismos } from '../ui/components/MapaSismos';
import styles from './Paginas.module.css';

const fmtLocal = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeStyle: 'medium' });
const fmtUtc = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'UTC' });
const virgula = (n: number, casas = 1) => n.toFixed(casas).replace('.', ',');

function tipoProfundidade(km: number) {
  if (km < 70) return 'Raso (até 70 km)';
  if (km < 300) return 'Intermediário (70 a 300 km)';
  return 'Profundo (mais de 300 km)';
}

export function DetalhePage() {
  const { id } = useParams(); // segmento dinamico da rota /sismos/:id
  const { usuario } = useAuth();
  const { dados: sismo, carregando, erro } = useRequisicao((signal) => buscarSismo(Number(id), signal), [id]);
  const [favorito, setFavorito] = useState<Favorito | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  useTituloPagina(sismo ? `M ${formatarMagnitude(sismo.magnitude)} – ${sismo.local}` : 'Detalhe do sismo');

  useEffect(() => {
    if (!usuario || !sismo) return;
    listarFavoritos()
      .then((lista) => setFavorito(lista.find((f) => f.sismoId === sismo.id) ?? null))
      .catch(() => setFavorito(null));
  }, [usuario, sismo]);

  async function alternarFavorito() {
    if (!sismo) return;
    setSalvando(true);
    setMensagem(null);
    try {
      if (favorito) {
        await removerFavorito(favorito);
        setFavorito(null);
        setMensagem('Sismo removido dos favoritos.');
      } else {
        setFavorito(await adicionarFavorito(sismo.id));
        setMensagem('Sismo salvo nos favoritos.');
      }
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) return <Carregando />;
  if (erro || !sismo) return <MensagemErro mensagem={erro ?? 'Sismo não encontrado.'} />;

  const data = new Date(sismo.dataHora);

  return (
    <>
      <CabecalhoPagina
        voltar={<Link to="/sismos">← Voltar para a lista</Link>}
        titulo={sismo.local}
        descricao={`Sismo de magnitude ${formatarMagnitude(sismo.magnitude)}, classificado como ${classificarMagnitude(sismo.magnitude).toLowerCase()}.`}
      />

      {mensagem && <MensagemSucesso>{mensagem}</MensagemSucesso>}

      <div className={styles.acoes}>
        {usuario ? (
          <button type="button" className="botao" onClick={alternarFavorito} disabled={salvando} aria-pressed={!!favorito}>
            {favorito ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          </button>
        ) : (
          <Link className="botao" to="/login" state={{ de: `/sismos/${sismo.id}` }}>Entrar para salvar</Link>
        )}
        {sismo.url && (
          <a className="botao botao-secundario" href={sismo.url} target="_blank" rel="noreferrer">
            Ver no site do USGS
          </a>
        )}
      </div>

      <GradeCards rotulo="Principais medidas">
        <CardResumo titulo="Magnitude" valor={formatarMagnitude(sismo.magnitude)}>
          {classificarMagnitude(sismo.magnitude)}
        </CardResumo>
        <CardResumo titulo="Profundidade" valor={`${virgula(sismo.profundidadeKm)} km`}>
          {tipoProfundidade(sismo.profundidadeKm)}
        </CardResumo>
        <CardResumo titulo="Tsunami" valor={sismo.tsunami ? 'Sim' : 'Não'}>
          {sismo.tsunami ? 'Alerta emitido pelo USGS' : 'Nenhum alerta emitido'}
        </CardResumo>
      </GradeCards>

      <dl className={styles.ficha}>
        <div><dt>Horário local</dt><dd>{fmtLocal.format(data)}</dd></div>
        <div><dt>Horário UTC</dt><dd className="numero">{fmtUtc.format(data)}</dd></div>
        <div><dt>Epicentro</dt><dd className="numero">{virgula(sismo.latitude, 3)}°, {virgula(sismo.longitude, 3)}°</dd></div>
        <div><dt>Escala</dt><dd>{sismo.tipoMagnitude ?? 'Não informada'}</dd></div>
        <div><dt>Código USGS</dt><dd className="numero">{sismo.usgsId}</dd></div>
      </dl>

      <MapaSismos sismos={[sismo]} centro={[sismo.latitude, sismo.longitude]} zoom={5} altura="baixa" />
    </>
  );
}
