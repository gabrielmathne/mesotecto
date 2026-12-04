import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { FiltroSismos } from '../data/@types';
import { useRequisicao } from '../data/hooks/useRequisicao';
import { useTituloPagina } from '../data/hooks/useTituloPagina';
import { buscarEstatisticas } from '../data/services/sismos.service';
import { formatarMagnitude } from '../data/utils/sismos';
import { CabecalhoPagina, Secao } from '../ui/components/CabecalhoPagina';
import { CardResumo, GradeCards } from '../ui/components/CardResumo';
import { Carregando, MensagemErro, Vazio } from '../ui/components/Estados';
import { FiltrosSismos } from '../ui/components/FiltrosSismos';
import styles from './Paginas.module.css';

const COR = '#b5291b'; // cor da marca
const TINTA = '#575b61';
const FILTRO_PADRAO: FiltroSismos = { dias: 30 };
// Sem animacao das barras para quem pediu menos movimento no sistema
const ANIMAR = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const eixo = { fontSize: 13, fill: TINTA, fontFamily: 'IBM Plex Sans, sans-serif' };

/** Grafico de barras simples: uma cor, valores escritos sobre as barras. */
function GraficoBarras<T extends { quantidade: number }>({ dados, chave, formatar }: {
  dados: T[];
  chave: keyof T & string;
  formatar?: (v: string) => string;
}) {
  return (
    <div className={styles.grafico}>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={dados} margin={{ top: 22, right: 4, left: -18, bottom: 0 }} accessibilityLayer>
          <CartesianGrid stroke="#dfd9cc" vertical={false} />
          <XAxis dataKey={chave} tick={eixo} tickLine={false} axisLine={{ stroke: '#1d1e20' }} tickFormatter={formatar} />
          <YAxis allowDecimals={false} tick={eixo} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: '#ebe6db' }} labelFormatter={formatar} />
          <Bar dataKey="quantidade" name="Sismos" fill={COR} maxBarSize={56} isAnimationActive={ANIMAR}>
            <LabelList dataKey="quantidade" position="top" style={{ ...eixo, fill: '#1d1e20', fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function EstatisticasPage() {
  useTituloPagina('Estatísticas');
  const [filtro, setFiltro] = useState<FiltroSismos>(FILTRO_PADRAO);
  const { dados, carregando, erro, recarregar } = useRequisicao(
    (signal) => buscarEstatisticas(filtro, signal),
    [JSON.stringify(filtro)],
  );

  return (
    <>
      <CabecalhoPagina
        titulo="Estatísticas"
        descricao="Como os sismos do período se distribuem no tempo, por magnitude e por região."
      />
      <FiltrosSismos filtro={filtro} onChange={setFiltro} padrao={FILTRO_PADRAO} />
      {erro && <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />}
      {carregando && !dados && <Carregando />}

      {dados && dados.total === 0 && (
        <Vazio titulo="Sem dados para esses filtros">Amplie o período ou reduza a magnitude mínima.</Vazio>
      )}

      {dados && dados.total > 0 && (
        <>
          <GradeCards rotulo="Resumo do período">
            <CardResumo titulo="Total de sismos" valor={dados.total}>No período selecionado</CardResumo>
            <CardResumo titulo="Maior magnitude" valor={formatarMagnitude(dados.magnitudeMaxima)}>
              Registrada no período
            </CardResumo>
            <CardResumo titulo="Região mais ativa" valor={dados.topLocais[0]?.quantidade ?? 0}>
              {dados.topLocais[0]?.local ?? '–'}
            </CardResumo>
          </GradeCards>

          <div className={styles.colunas}>
            <Secao titulo="Sismos por dia" id="g-dia">
              <GraficoBarras dados={dados.porDia} chave="dia" formatar={(d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`} />
            </Secao>
            <Secao titulo="Por faixa de magnitude" id="g-faixa">
              <GraficoBarras dados={dados.porFaixa} chave="faixa" />
            </Secao>
          </div>

          <Secao titulo="Regiões mais ativas" id="g-locais">
            <ol className={styles.ranking}>
              {dados.topLocais.map((l) => (
                <li key={l.local}>
                  <span>{l.local}</span>
                  <span>{l.quantidade}</span>
                </li>
              ))}
            </ol>
          </Secao>
        </>
      )}
    </>
  );
}
