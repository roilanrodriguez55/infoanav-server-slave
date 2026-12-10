import api from '@/services/config/axiosConfig';

const TAMANO_PAGINA = 1000;
const SENALES_SELECT = 'id_senal,codigo_lsm,nombre,latitud,longitud,es_virtual,tipo:tipos_senal(nombre)';
const MEDICIONES_SELECT = 'id_senal,id_sensor,clave_medicion,nombre_sensor,unidad,valor,fecha_medicion';

interface SenalFila {
  id_senal: string;
  codigo_lsm: string;
  nombre: string | null;
  latitud: number;
  longitud: number;
  es_virtual: boolean;
  tipo: { nombre: string } | null;
}

export interface MedicionMapa {
  id_senal: string;
  id_sensor: string;
  clave_medicion: string | null;
  nombre_sensor: string;
  unidad: string | null;
  valor: string | null;
  fecha_medicion: string;
}

export interface SenalMapa {
  id_senal: string;
  codigo_lsm: string;
  nombre: string | null;
  tipo: string | null;
  es_virtual: boolean;
  latitud: number;
  longitud: number;
  // Posicion dinamica: ultima medicion de los sensores 'lat' y 'long'. Null si no hay dato valido.
  dinamica: { latitud: number; longitud: number } | null;
  sensores: MedicionMapa[];
  fecha_ultima_medicion: string | null;
}

// Pide todas las filas de una ruta PostgREST paginando con limit/offset hasta una pagina vacia.
async function obtenerTodas<T>(ruta: string): Promise<T[]> {
  const filas: T[] = [];
  let lote: T[];
  do {
    const response = await api.get<T[]>(`${ruta}&limit=${TAMANO_PAGINA}&offset=${filas.length}`);
    lote = response.data;
    filas.push(...lote);
  } while (lote.length > 0);
  return filas;
}

const numeroValido = (valor: string | null | undefined): number | null => {
  if (valor === null || valor === undefined || valor.trim() === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
};

const ultimaFecha = (mediciones: MedicionMapa[]): string | null => {
  const milisegundos = mediciones.map((medicion) => Date.parse(medicion.fecha_medicion)).filter(Number.isFinite);
  return milisegundos.length > 0 ? new Date(Math.max(...milisegundos)).toISOString() : null;
};

export async function cargarMapaSenales(): Promise<SenalMapa[]> {
  const [senales, mediciones] = await Promise.all([
    obtenerTodas<SenalFila>(
      `/senales?deleted_at=is.null&fecha_retirada=is.null&latitud=not.is.null&longitud=not.is.null&select=${SENALES_SELECT}&order=id_senal.asc`
    ),
    obtenerTodas<MedicionMapa>(`/v_ultimas_mediciones?select=${MEDICIONES_SELECT}&order=id_senal.asc,id_sensor.asc`),
  ]);

  const porSenal = new Map<string, MedicionMapa[]>();
  for (const medicion of mediciones) {
    const lista = porSenal.get(medicion.id_senal) ?? [];
    lista.push(medicion);
    porSenal.set(medicion.id_senal, lista);
  }

  return senales.map((senal) => {
    const sensores = porSenal.get(senal.id_senal) ?? [];
    const latitud = numeroValido(sensores.find((sensor) => sensor.clave_medicion === 'lat')?.valor);
    const longitud = numeroValido(sensores.find((sensor) => sensor.clave_medicion === 'long')?.valor);
    return {
      id_senal: senal.id_senal,
      codigo_lsm: senal.codigo_lsm,
      nombre: senal.nombre,
      tipo: senal.tipo?.nombre ?? null,
      es_virtual: senal.es_virtual,
      latitud: senal.latitud,
      longitud: senal.longitud,
      dinamica: latitud !== null && longitud !== null ? { latitud, longitud } : null,
      sensores,
      fecha_ultima_medicion: ultimaFecha(sensores),
    };
  });
}
