import { useEffect, useState } from 'react';
import type { FiltroSismos, Regiao } from '../../data/@types';
import { listarRegioes } from '../../data/services/sismos.service';
import styles from './FiltrosSismos.module.css';

interface Props {
  filtro: FiltroSismos;
  /** Callback: o estado do filtro mora na pagina (elevacao de estado). */
  onChange: (novo: FiltroSismos) => void;
  /** Filtro inicial da pagina, usado pelo botao "Limpar filtros" */
  padrao: FiltroSismos;
}

const numeroOuUndefined = (v: string) => (v === '' ? undefined : Number(v));

export function FiltrosSismos({ filtro, onChange, padrao }: Props) {
  const [regioes, setRegioes] = useState<Regiao[]>([]);

  useEffect(() => {
    listarRegioes().then(setRegioes).catch(() => setRegioes([]));
  }, []); // [] = executa apenas na montagem

  const alterar = (parcial: Partial<FiltroSismos>) => onChange({ ...filtro, ...parcial });
  const alterado = JSON.stringify(filtro) !== JSON.stringify(padrao);

  return (
    <form className={styles.filtros} onSubmit={(e) => e.preventDefault()} aria-label="Filtros de sismos">
      <label className="campo">
        Magnitude mínima
        <select value={filtro.magMin ?? ''} onChange={(e) => alterar({ magMin: numeroOuUndefined(e.target.value) })}>
          <option value="">Todas</option>
          {[1, 2.5, 4, 4.5, 5, 6, 7].map((m) => <option key={m} value={m}>{String(m).replace('.', ',')} ou mais</option>)}
        </select>
      </label>

      <label className="campo">
        Período
        <select value={filtro.dias ?? 7} onChange={(e) => alterar({ dias: Number(e.target.value) })}>
          <option value={1}>Últimas 24 horas</option>
          <option value={7}>Últimos 7 dias</option>
          <option value={30}>Últimos 30 dias</option>
        </select>
      </label>

      <label className="campo">
        Região
        <select value={filtro.regiaoId ?? ''} onChange={(e) => alterar({ regiaoId: numeroOuUndefined(e.target.value) })}>
          <option value="">Mundo todo</option>
          {regioes.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
        </select>
      </label>

      <label className="campo">
        Profundidade máxima (km)
        <input
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Qualquer"
          value={filtro.profMax ?? ''}
          onChange={(e) => alterar({ profMax: numeroOuUndefined(e.target.value) })}
        />
      </label>

      <div className={styles.rodape}>
        <label className={styles.checkbox}>
          <input type="checkbox" checked={!!filtro.tsunami} onChange={(e) => alterar({ tsunami: e.target.checked || undefined })} />
          Somente com alerta de tsunami
        </label>
        {alterado && (
          <button type="button" className="botao-texto" onClick={() => onChange(padrao)}>Limpar filtros</button>
        )}
      </div>
    </form>
  );
}
