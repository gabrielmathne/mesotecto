import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { FiltroSismos } from '../data/@types';
import { useRequisicao } from '../data/hooks/useRequisicao';
import { useTituloPagina } from '../data/hooks/useTituloPagina';
import { listarSismos } from '../data/services/sismos.service';
import { formatarDataHora, formatarMagnitude } from '../data/utils/sismos';
import { CabecalhoPagina } from '../ui/components/CabecalhoPagina';
import { CardResumo, GradeCards } from '../ui/components/CardResumo';
import { Carregando, MensagemErro } from '../ui/components/Estados';
import { FiltrosSismos } from '../ui/components/FiltrosSismos';
import { MapaSismos } from '../ui/components/MapaSismos';
import styles from './Paginas.module.css';

const CINCO_MINUTOS = 5 * 60 * 1000;
const FILTRO_PADRAO: FiltroSismos = { dias: 7, magMin: 2.5 };
const fmtHora = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' });

export function MapaPage() {
  useTituloPagina('Mapa de sismos');
  const [filtro, setFiltro] = useState<FiltroSismos>(FILTRO_PADRAO);
  const { dados, carregando, erro, recarregar } = useRequisicao(
    (signal) => listarSismos(filtro, signal),
    [JSON.stringify(filtro)],
    CINCO_MINUTOS, // acompanha a sincronizacao do back-end
  );

  const sismos = dados?.dados ?? [];
  const maior = sismos.reduce<(typeof sismos)[number] | undefined>(
    (m, s) => (!m || s.magnitude > m.magnitude ? s : m),
    undefined,
  );
  const ultimo = sismos[0];

  return (
    <>
      <CabecalhoPagina
        titulo="Atividade sísmica no mundo"
        descricao="Terremotos registrados pelo Serviço Geológico dos Estados Unidos (USGS), atualizados a cada cinco minutos."
        lateral={
          <span className={styles.status} aria-live="polite">
            <span className={styles.statusPonto} aria-hidden="true" />
            {carregando ? 'Atualizando…' : `Atualizado às ${fmtHora.format(new Date())}`}
          </span>
        }
      />

      <FiltrosSismos filtro={filtro} onChange={setFiltro} padrao={FILTRO_PADRAO} />

      {erro && <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />}

      <GradeCards rotulo="Resumo do período">
        <CardResumo titulo="Sismos no período" valor={dados ? dados.total : '–'}>
          Com os filtros atuais
        </CardResumo>
        <CardResumo titulo="Maior magnitude" valor={maior ? formatarMagnitude(maior.magnitude) : '–'}>
          {maior ? <Link to={`/sismos/${maior.id}`}>{maior.local}</Link> : 'Sem registros'}
        </CardResumo>
        <CardResumo titulo="Mais recente" valor={ultimo ? formatarMagnitude(ultimo.magnitude) : '–'}>
          {ultimo ? formatarDataHora(ultimo.dataHora) : 'Sem registros'}
        </CardResumo>
      </GradeCards>

      {carregando && !dados && <Carregando texto="Buscando sismos…" />}
      <MapaSismos sismos={sismos} />
      <p className={styles.dica}>
        Prefere ler em texto? <Link to="/sismos">Veja os mesmos sismos em lista</Link>.
      </p>
    </>
  );
}
