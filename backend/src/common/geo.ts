const RAIO_TERRA_KM = 6371;
const rad = (graus: number) => (graus * Math.PI) / 180;

/** Distancia em km entre dois pontos (formula de Haversine). */
export function distanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA_KM * Math.asin(Math.sqrt(a));
}

export interface Caixa {
  latMin: number;
  latMax: number;
  lonMin: number;
  lonMax: number;
}

export function dentroDaCaixa(lat: number, lon: number, c: Caixa): boolean {
  return lat >= c.latMin && lat <= c.latMax && lon >= c.lonMin && lon <= c.lonMax;
}
