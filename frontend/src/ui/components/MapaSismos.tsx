import 'leaflet/dist/leaflet.css';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import { Link } from 'react-router-dom';
import type { Sismo } from '../../data/@types';
import { corMagnitude, formatarDataHora, formatarMagnitude, raioMarcador } from '../../data/utils/sismos';
import styles from './MapaSismos.module.css';

interface Props {
  sismos: Sismo[];
  centro?: [number, number];
  zoom?: number;
  altura?: 'normal' | 'baixa';
}

export function MapaSismos({ sismos, centro = [0, -20], zoom = 2, altura = 'normal' }: Props) {
  // Menores primeiro: os maiores ficam por cima
  const ordenados = [...sismos].sort((a, b) => a.magnitude - b.magnitude);

  return (
    <div
      className={`${styles.mapa} ${altura === 'baixa' ? styles.baixa : ''}`}
      role="region"
      aria-label={`Mapa com ${sismos.length} sismo(s)`}
    >
      <MapContainer center={centro} zoom={zoom} minZoom={2} worldCopyJump className={styles.leaflet}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {ordenados.map((s) => (
          <CircleMarker
            key={s.id}
            center={[s.latitude, s.longitude]}
            radius={raioMarcador(s.magnitude)}
            pathOptions={{ color: '#1d1e20', weight: 0.8, fillColor: corMagnitude(s.magnitude), fillOpacity: 0.75 }}
          >
            <Popup>
              <strong>M {formatarMagnitude(s.magnitude)}</strong> – {s.local}
              <br />
              {formatarDataHora(s.dataHora)} · {s.profundidadeKm.toFixed(0)} km de profundidade
              <br />
              <Link to={`/sismos/${s.id}`}>Ver detalhes</Link>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <ul className={styles.legenda} aria-label="Legenda de magnitude">
        <li className={styles.legendaTitulo}>Magnitude (cor e tamanho do círculo):</li>
        {[2, 3, 4, 5, 6, 7].map((m) => (
          <li key={m}>
            <span style={{ background: corMagnitude(m) }} aria-hidden="true" />
            {m === 2 ? 'menor que 3' : m === 7 ? '7 ou mais' : `${m} a ${m},9`}
          </li>
        ))}
      </ul>
    </div>
  );
}
