const RADIO_TIERRA_M = 6371000;

const aRadianes = (grados: number): number => (grados * Math.PI) / 180;

// Distancia en metros entre dos puntos (formula de haversine).
export function distanciaMetros(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = aRadianes(lat2 - lat1);
  const dLon = aRadianes(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(aRadianes(lat1)) * Math.cos(aRadianes(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.sqrt(a));
}
