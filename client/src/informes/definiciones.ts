import { format } from 'date-fns';
import { dateRangeFilters, type Filter } from '@/lib/postgrest';
import type { CeldaExport } from '@/lib/exportar';
import type { FilaVista, Vista } from '@/services/api/informesApi';
import type { Pantalla } from './pantallas';

// Las claves validas estan en parametros.ts; cada valor llega como texto.
export type Parametro = string;
export type Parametros = Partial<Record<string, string>>;
export type Formato = 'texto' | 'fechahora' | 'horas' | 'moneda' | 'numero';

export interface ColumnaInforme {
  clave: string;
  titulo: string;
  formato: Formato;
}

// Nivel de agrupacion: cada valor distinto de `valor` abre un grupo con su subtotal.
export interface Nivel {
  titulo: string;
  valor: (fila: FilaVista) => string;
}

export interface DefinicionInforme {
  codigo: string;
  titulo: string;
  pantalla: Pantalla;
  vista: Vista;
  parametros: Record<string, 'obligatorio' | 'opcional'>;
  filtros: (parametros: Parametros) => Filter[];
  columnas: ColumnaInforme[];
  ordenFilas: string;
  niveles: Nivel[];
  // Columnas que se suman en subtotales y total general.
  sumar: string[];
  unidad: string;
  encabezado?: (filas: FilaVista[], parametros: Parametros) => [string, string][];
}

export type Bloque =
  | { tipo: 'grupo'; nivel: number; etiqueta: string }
  | { tipo: 'dato'; valores: FilaVista }
  | { tipo: 'subtotal'; etiqueta: string; valores: Record<string, number> };

export interface Hoja {
  titulo: string;
  encabezado: [string, string][];
  columnas: ColumnaInforme[];
  bloques: Bloque[];
  total: { etiqueta: string; valores: Record<string, number> };
  cantidad: number;
}

const porLsm = (p: Parametros): Filter[] => (p.lsm ? [{ column: 'codigo_lsm', op: 'eq', value: p.lsm }] : []);
const porEmpresa = (p: Parametros): Filter[] => (p.empresa ? [{ column: 'id_empresa', op: 'eq', value: p.empresa }] : []);
const anio = (fila: FilaVista): string => String(fila.fecha_falla).slice(0, 4);

const COLUMNAS_FALLA_SENAL: ColumnaInforme[] = [
  { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
  { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
  { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
  { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
  { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
  { clave: 'origen_falla', titulo: 'Origen', formato: 'texto' },
  { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
];

// Encabezado con los datos de la señal, tomados de la primera falla. Sin fallas solo queda el código.
const encabezadoSenal = (filas: FilaVista[], p: Parametros): [string, string][] => {
  const fila = filas[0];
  if (!fila) return [['Código LSM', p.lsm ?? '']];
  return [
    ['Código LSM', String(fila.codigo_lsm)],
    ['Nombre', String(fila.nombre_senal ?? '')],
    ['Empresa', String(fila.empresa ?? '')],
    ['Zona', String(fila.zona ?? '')],
    ['Estación', String(fila.estacion ?? '')],
    ['Categoría', String(fila.categoria ?? '')],
    ['Tipo', String(fila.tipo_senal ?? '')],
  ];
};

const nivelEmpresa: Nivel = { titulo: 'Empresa', valor: (fila) => String(fila.empresa ?? 'Sin empresa') };

export const DEFINICIONES_FALLAS_MANT: Record<string, DefinicionInforme> = {
  'fallas-senal-periodo': {
    codigo: 'fallas-senal-periodo',
    pantalla: 'fallas',
    titulo: 'Fallas de una señal en un período',
    vista: 'fallas',
    parametros: { lsm: 'obligatorio', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [...porLsm(p), ...dateRangeFilters('fecha_falla', p.desde, p.hasta)],
    columnas: COLUMNAS_FALLA_SENAL,
    ordenFilas: 'fecha_falla',
    niveles: [],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
    encabezado: encabezadoSenal,
  },
  'fallas-senal-historial': {
    codigo: 'fallas-senal-historial',
    pantalla: 'fallas',
    titulo: 'Todas las fallas de una señal',
    vista: 'fallas',
    parametros: { lsm: 'obligatorio' },
    // Historial desde 1996 fijo, como en la consulta de Access.
    filtros: (p) => [...porLsm(p), { column: 'fecha_falla', op: 'gte', value: '1996-01-01T00:00:00' }],
    columnas: COLUMNAS_FALLA_SENAL,
    ordenFilas: 'fecha_falla',
    niveles: [{ titulo: 'Año', valor: anio }],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
    encabezado: encabezadoSenal,
  },
  'dispo-periodo-general': {
    codigo: 'dispo-periodo-general',
    pantalla: 'fallas',
    titulo: 'Disponibilidad general por período',
    vista: 'fallas',
    parametros: { desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => dateRangeFilters('fecha_falla', p.desde, p.hasta),
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'estacion', titulo: 'Estación', formato: 'texto' },
      { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
      { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
      { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
      { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
      { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
      { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
    ],
    ordenFilas: 'fecha_falla',
    niveles: [
      { titulo: 'Zona', valor: (fila) => String(fila.zona ?? 'Sin zona') },
      nivelEmpresa,
    ],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-no-imputables': {
    codigo: 'fallas-no-imputables',
    pantalla: 'fallas',
    titulo: 'Fallas no imputables',
    vista: 'fallas',
    parametros: { desde: 'obligatorio', hasta: 'obligatorio' },
    // Criterio: no imputables son las de origen distinto de SISTEMA (huracan, vandalismo, colision, etc.).
    // Access filtra ORFALLA <> 1 y la BD no tiene ese codigo; se asume que el 1 es SISTEMA. Verificar en Access.
    filtros: (p) => [{ column: 'origen_falla', op: 'neq', value: 'SISTEMA' }, ...dateRangeFilters('fecha_falla', p.desde, p.hasta)],
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'zona', titulo: 'Zona', formato: 'texto' },
      { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
      { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
      { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
      { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
      { clave: 'origen_falla', titulo: 'Origen', formato: 'texto' },
      { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
    ],
    ordenFilas: 'fecha_falla',
    niveles: [nivelEmpresa],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'mant-por-emp': {
    codigo: 'mant-por-emp',
    pantalla: 'mantenimientos',
    titulo: 'Mantenimientos por empresa',
    vista: 'mantenimientos',
    parametros: { desde: 'obligatorio', hasta: 'obligatorio', empresa: 'opcional' },
    // MO (Mantenimiento Operativo) queda fuera, como en la consulta "Mant por Emp" de Access.
    filtros: (p) => [{ column: 'tipo_mant', op: 'neq', value: 'MO' }, ...porEmpresa(p), ...dateRangeFilters('fecha_inicio', p.desde, p.hasta)],
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'zona', titulo: 'Zona', formato: 'texto' },
      { clave: 'tipo_mant', titulo: 'Tipo', formato: 'texto' },
      { clave: 'fecha_inicio', titulo: 'Fecha inicio', formato: 'fechahora' },
      { clave: 'fecha_finalizacion', titulo: 'Fecha fin', formato: 'fechahora' },
      { clave: 'horas_empleadas', titulo: 'Horas', formato: 'horas' },
      { clave: 'aseguro', titulo: 'Aseguró', formato: 'texto' },
      { clave: 'trabajo_realizado', titulo: 'Trabajo realizado', formato: 'texto' },
      { clave: 'costo_mn', titulo: 'Costo MN', formato: 'moneda' },
      { clave: 'costo_mlc', titulo: 'Costo MLC', formato: 'moneda' },
      { clave: 'diesel_lit', titulo: 'Diesel (L)', formato: 'numero' },
      { clave: 'gasolina_lit', titulo: 'Gasolina (L)', formato: 'numero' },
      { clave: 'orden', titulo: 'Orden', formato: 'texto' },
    ],
    ordenFilas: 'fecha_inicio',
    niveles: [nivelEmpresa],
    sumar: ['horas_empleadas', 'costo_mn', 'costo_mlc'],
    unidad: 'mantenimientos',
  },
  'levas-por-emp': {
    codigo: 'levas-por-emp',
    pantalla: 'mantenimientos',
    titulo: 'Levas por empresa',
    vista: 'mantenimientos',
    parametros: { desde: 'obligatorio', hasta: 'obligatorio', empresa: 'opcional' },
    // Regla literal de Access: inicio y fin dentro del rango. Las levas sin fecha de fin quedan fuera.
    filtros: (p) => [
      { column: 'tipo_mant', op: 'eq', value: 'LMF' },
      ...porEmpresa(p),
      ...dateRangeFilters('fecha_inicio', p.desde, p.hasta),
      ...dateRangeFilters('fecha_finalizacion', p.desde, p.hasta),
    ],
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'zona', titulo: 'Zona', formato: 'texto' },
      { clave: 'tipo_mant', titulo: 'Tipo', formato: 'texto' },
      { clave: 'fecha_inicio', titulo: 'Fecha inicio', formato: 'fechahora' },
      { clave: 'fecha_finalizacion', titulo: 'Fecha fin', formato: 'fechahora' },
      { clave: 'aseguro', titulo: 'Aseguró', formato: 'texto' },
      { clave: 'trabajo_realizado', titulo: 'Trabajo realizado', formato: 'texto' },
    ],
    ordenFilas: 'fecha_inicio',
    niveles: [nivelEmpresa],
    sumar: [],
    unidad: 'levas',
  },
};

const sumas = (filas: FilaVista[], claves: string[]): Record<string, number> =>
  Object.fromEntries(
    claves.map((clave) => [clave, filas.reduce((total, fila) => total + (fila[clave] === null ? 0 : Number(fila[clave])), 0)]),
  );

const ordenarGrupos = (a: string, b: string): number => a.localeCompare(b, 'es', { numeric: true });

function bloquesDe(filas: FilaVista[], niveles: Nivel[], definicion: DefinicionInforme, nivel = 0): Bloque[] {
  if (nivel === niveles.length) return filas.map((valores): Bloque => ({ tipo: 'dato', valores }));

  const grupos = new Map<string, FilaVista[]>();
  for (const fila of filas) {
    const clave = niveles[nivel].valor(fila);
    grupos.set(clave, [...(grupos.get(clave) ?? []), fila]);
  }

  return [...grupos.keys()].sort(ordenarGrupos).flatMap((clave): Bloque[] => {
    const grupo = grupos.get(clave) ?? [];
    return [
      { tipo: 'grupo', nivel, etiqueta: `${niveles[nivel].titulo}: ${clave}` },
      ...bloquesDe(grupo, niveles, definicion, nivel + 1),
      { tipo: 'subtotal', etiqueta: `Subtotal ${clave} (${grupo.length} ${definicion.unidad})`, valores: sumas(grupo, definicion.sumar) },
    ];
  });
}

// Arma la hoja del informe a partir de las filas ya leidas: orden, agrupacion y totales.
export function construirHoja(definicion: DefinicionInforme, filasSinOrden: FilaVista[], parametros: Parametros): Hoja {
  const filas = [...filasSinOrden].sort((a, b) => String(a[definicion.ordenFilas] ?? '').localeCompare(String(b[definicion.ordenFilas] ?? '')));
  return {
    titulo: definicion.titulo,
    encabezado: definicion.encabezado?.(filas, parametros) ?? [],
    columnas: definicion.columnas,
    bloques: bloquesDe(filas, definicion.niveles, definicion),
    total: { etiqueta: `Total general (${filas.length} ${definicion.unidad})`, valores: sumas(filas, definicion.sumar) },
    cantidad: filas.length,
  };
}

const formatoNumero = new Intl.NumberFormat('es', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const formatoMoneda = new Intl.NumberFormat('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Texto para pantalla e impresion; la exportacion usa valorExportable.
export function formatearCelda(valor: FilaVista[string] | undefined, formato: Formato): string {
  if (valor === null || valor === undefined || valor === '') return '';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  if (formato === 'fechahora') {
    const fecha = new Date(String(valor));
    return Number.isNaN(fecha.getTime()) ? String(valor) : format(fecha, 'dd/MM/yyyy HH:mm');
  }
  if (formato === 'horas' || formato === 'numero') return formatoNumero.format(Number(valor));
  if (formato === 'moneda') return formatoMoneda.format(Number(valor));
  return String(valor);
}

export type FilaExportable = Record<string, CeldaExport>;

// Filas planas para Excel, PDF y CSV: columna Grupo con la ruta de grupos, subtotales y total al final.
export function aplanarHoja(hoja: Hoja): { columnas: { clave: string; titulo: string }[]; filas: FilaExportable[] } {
  const columnas = [{ clave: 'grupo', titulo: 'Grupo' }, ...hoja.columnas.map(({ clave, titulo }) => ({ clave, titulo }))];
  const ruta: string[] = [];
  const filas: FilaExportable[] = [];

  for (const bloque of hoja.bloques) {
    if (bloque.tipo === 'grupo') {
      ruta.length = bloque.nivel;
      ruta[bloque.nivel] = bloque.etiqueta;
      filas.push({ grupo: bloque.etiqueta });
    } else if (bloque.tipo === 'dato') {
      const celdas = Object.fromEntries(
        hoja.columnas.map((columna) => [
          columna.clave,
          columna.formato === 'fechahora' ? formatearCelda(bloque.valores[columna.clave], 'fechahora') : (bloque.valores[columna.clave] ?? null),
        ]),
      );
      filas.push({ grupo: ruta.join(' / '), ...celdas });
    } else {
      filas.push({ grupo: bloque.etiqueta, ...bloque.valores });
    }
  }

  filas.push({ grupo: hoja.total.etiqueta, ...hoja.total.valores });
  return { columnas, filas };
}
