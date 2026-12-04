import { Link } from 'react-router-dom';
import type { Sismo } from '../../data/@types';
import { classificarMagnitude, corMagnitude, formatarDataHora, formatarMagnitude } from '../../data/utils/sismos';
import { Vazio } from './Estados';
import styles from './TabelaSismos.module.css';

export function TabelaSismos({ sismos }: { sismos: Sismo[] }) {
  if (!sismos.length) {
    return (
      <Vazio titulo="Nenhum sismo encontrado">
        Tente diminuir a magnitude mínima ou ampliar o período.
      </Vazio>
    );
  }

  return (
    <div className={styles.rolagem}>
      <table className={styles.tabela}>
        <caption className="visualmente-oculto">Sismos encontrados, do mais recente para o mais antigo</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.num}>Magnitude</th>
            <th scope="col">Local</th>
            <th scope="col">Data e hora</th>
            <th scope="col" className={styles.num}>Profundidade</th>
          </tr>
        </thead>
        <tbody>
          {sismos.map((s) => (
            <tr key={s.id}>
              <td className={styles.num}>
                <span className={styles.mag}>
                  <span className={styles.ponto} style={{ background: corMagnitude(s.magnitude) }} aria-hidden="true" />
                  {formatarMagnitude(s.magnitude)}
                </span>
                <span className={styles.classe}>{classificarMagnitude(s.magnitude)}</span>
              </td>
              <td>
                <Link to={`/sismos/${s.id}`}>{s.local}</Link>
                {s.tsunami && <span className={styles.tsunami}>Alerta de tsunami</span>}
              </td>
              <td className={styles.data}>{formatarDataHora(s.dataHora)}</td>
              <td className={styles.num}>{s.profundidadeKm.toFixed(0)} km</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
