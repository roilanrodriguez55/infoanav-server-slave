import api from '@/services/config/axiosConfig';
import type { AxiosError } from 'axios';
import { filterToParam, parseContentRange, type Filter } from '@/lib/postgrest';

// Vistas de informes: la columna de id sirve de orden estable para la paginacion por lotes.
export const VISTAS = {
  fallas: { path: '/v_inf_fallas', id: 'id_falla' },
  mantenimientos: { path: '/v_inf_mantenimientos', id: 'id_mantenimiento' },
} as const;

// Cualquier otro nombre es la vista api.v_inf_<nombre>, que debe exponer una columna `id` unica.
export type Vista = string;

const destino = (vista: Vista): { path: string; id: string } =>
  (VISTAS as Record<string, { path: string; id: string }>)[vista] ?? { path: `/v_inf_${vista}`, id: 'id' };

// Por encima de este total la pagina pide confirmacion antes de leer todas las filas.
export const UMBRAL_CONFIRMACION = 5000;

// Tamaño de lote al leer la vista; PostgREST puede limitar filas por respuesta.
const LOTE = 1000;

export type FilaVista = Record<string, string | number | boolean | null>;

export interface RespuestaInforme<T> {
  success: boolean;
  message: string;
  data: T | null;
}

export interface OpcionCatalogo {
  id: string;
  nombre: string;
}

const condiciones = (filtros: Filter[]): string => filtros.map(filterToParam).filter(Boolean).join('&');

const mensajeError = (error: unknown): string => {
  const axiosError = error as AxiosError<{ message?: string }>;
  return axiosError.response?.data?.message ?? axiosError.message;
};

// Cuenta las filas con Prefer: count=exact y limit=1; el total sale de Content-Range.
export async function contarFilas(vista: Vista, filtros: Filter[]): Promise<RespuestaInforme<number>> {
  try {
    const where = condiciones(filtros);
    const response = await api.get(`${destino(vista).path}?select=*&limit=1${where ? `&${where}` : ''}`, {
      headers: { Prefer: 'count=exact' },
    });
    const total = parseContentRange(response.headers['content-range'] as string | undefined).total ?? 0;
    return { success: true, message: 'Conteo obtenido', data: total };
  } catch (error: unknown) {
    return { success: false, message: mensajeError(error), data: null };
  }
}

// Lee todas las filas que cumplen los filtros por lotes hasta una respuesta vacia.
export async function leerFilas(vista: Vista, filtros: Filter[]): Promise<RespuestaInforme<FilaVista[]>> {
  try {
    const where = condiciones(filtros);
    const filas: FilaVista[] = [];
    for (let desplazamiento = 0; ; desplazamiento += LOTE) {
      const response = await api.get<FilaVista[]>(
        `${destino(vista).path}?select=*${where ? `&${where}` : ''}&order=${destino(vista).id}.asc&limit=${LOTE}&offset=${desplazamiento}`,
      );
      if (response.data.length === 0) break;
      filas.push(...response.data);
    }
    return { success: true, message: 'Filas obtenidas', data: filas };
  } catch (error: unknown) {
    return { success: false, message: mensajeError(error), data: null };
  }
}

export async function listarSenalesOpciones(): Promise<OpcionCatalogo[]> {
  const response = await api.get<{ codigo_lsm: string; nombre: string | null }[]>(
    '/senales?select=codigo_lsm,nombre&deleted_at=is.null&order=codigo_lsm.asc',
  );
  return response.data.map((senal) => ({ id: senal.codigo_lsm, nombre: senal.nombre ? `${senal.codigo_lsm} - ${senal.nombre}` : senal.codigo_lsm }));
}

export async function listarEmpresasOpciones(): Promise<OpcionCatalogo[]> {
  const response = await api.get<{ id_empresa: string; nombre: string }[]>(
    '/empresas?select=id_empresa,nombre&deleted_at=is.null&order=nombre.asc',
  );
  return response.data.map((empresa) => ({ id: empresa.id_empresa, nombre: empresa.nombre }));
}

// Opciones de un catalogo cualquiera (parametros tipo `catalogo`); `nombre` es la columna de texto.
export async function listarCatalogoOpciones(tabla: string, id: string, nombre = 'nombre'): Promise<OpcionCatalogo[]> {
  const response = await api.get<Record<string, string>[]>(`/${tabla}?select=${id},${nombre}&deleted_at=is.null&order=${nombre}.asc`);
  return response.data.map((fila) => ({ id: fila[id], nombre: fila[nombre] }));
}
