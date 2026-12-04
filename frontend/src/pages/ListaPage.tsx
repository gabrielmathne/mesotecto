import { useState } from 'react';
import type { FiltroSismos } from '../data/@types';
import { useRequisicao } from '../data/hooks/useRequisicao';
import { useTituloPagina } from '../data/hooks/useTituloPagina';
import { listarSismos } from '../data/services/sismos.service';
import { CabecalhoPagina } from '../ui/components/CabecalhoPagina';
import { Carregando, MensagemErro } from '../ui/components/Estados';
import { FiltrosSismos } from '../ui/components/FiltrosSismos';
import { TabelaSismos } from '../ui/components/TabelaSismos';

const FILTRO_PADRAO: FiltroSismos = { dias: 7, magMin: 2.5 };

export function ListaPage() {
  useTituloPagina('Lista de sismos');
  const [filtro, setFiltro] = useState<FiltroSismos>(FILTRO_PADRAO);
  const { dados, carregando, erro, recarregar } = useRequisicao(
    (signal) => listarSismos(filtro, signal),
    [JSON.stringify(filtro)],
  );

  return (
    <>
      <CabecalhoPagina
        titulo="Lista de sismos"
        descricao="Todos os eventos do período, do mais recente para o mais antigo. Selecione um local para ver os detalhes."
        lateral={dados && <span aria-live="polite"><strong className="numero">{dados.total}</strong> sismo(s) encontrado(s)</span>}
      />
      <FiltrosSismos filtro={filtro} onChange={setFiltro} padrao={FILTRO_PADRAO} />
      {erro && <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />}
      {carregando && !dados && <Carregando />}
      {dados && <TabelaSismos sismos={dados.dados} />}
    </>
  );
}
