import { dateRangeFilters, type Filter } from '@/lib/postgrest';
import type { ColumnaInforme, DefinicionInforme, Parametros } from '../definiciones';

// Vista mant_detalle = api.v_inf_mant_detalle (id = id_mantenimiento).
// Sin tipo elegido se excluye MO, como en las consultas de Access; con tipo elegido se filtra por ese tipo (MO para "solo MO").
const igual = (column: string, value: string | undefined): Filter[] => (value ? [{ column, op: 'eq', value }] : []);
const filtroTipo = (p: Parametros): Filter[] => (p.tipo_mant ? igual('id_tipo_mant', p.tipo_mant) : [{ column: 'tipo_mant', op: 'neq', value: 'MO' }]);

const COLUMNAS_EMPRESA_PERIODO: ColumnaInforme[] = [
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'zona', titulo: 'Zona', formato: 'texto' },
  { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
  { clave: 'tipo_mant', titulo: 'Tipo mant.', formato: 'texto' },
  { clave: 'fecha_inicio', titulo: 'Fecha inicio', formato: 'fechahora' },
  { clave: 'fecha_finalizacion', titulo: 'Fecha fin', formato: 'fechahora' },
  { clave: 'horas_empleadas', titulo: 'Horas', formato: 'horas' },
  { clave: 'aseguro', titulo: 'Aseguró', formato: 'texto' },
  { clave: 'estado', titulo: 'Estado', formato: 'texto' },
  { clave: 'trabajo_realizado', titulo: 'Trabajo realizado', formato: 'texto' },
  { clave: 'costo_mn', titulo: 'Costo MN', formato: 'moneda' },
  { clave: 'costo_mlc', titulo: 'Costo MLC', formato: 'moneda' },
  { clave: 'diesel_lit', titulo: 'Diesel (L)', formato: 'numero' },
  { clave: 'gasolina_lit', titulo: 'Gasolina (L)', formato: 'numero' },
  { clave: 'orden', titulo: 'Orden', formato: 'texto' },
  { clave: 'introdujo', titulo: 'Introdujo', formato: 'texto' },
];

const COLUMNAS_SENAL_PERIODO: ColumnaInforme[] = [
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'zona', titulo: 'Zona', formato: 'texto' },
  { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
  { clave: 'tipo_mant', titulo: 'Tipo mant.', formato: 'texto' },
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
];

// Historial de una señal (Mant1) y mantenimientos de una fecha (Mantenimientos por Fecha) comparten campos de ejecucion.
const COLUMNAS_EJECUCION: ColumnaInforme[] = [
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
  { clave: 'tipo_mant', titulo: 'Tipo mant.', formato: 'texto' },
  { clave: 'fecha_inicio', titulo: 'Fecha inicio', formato: 'fechahora' },
  { clave: 'fecha_finalizacion', titulo: 'Fecha fin', formato: 'fechahora' },
  { clave: 'aseguro', titulo: 'Aseguró', formato: 'texto' },
  { clave: 'estado', titulo: 'Estado', formato: 'texto' },
  { clave: 'trabajo_realizado', titulo: 'Trabajo realizado', formato: 'texto' },
  { clave: 'costo_mn', titulo: 'Costo MN', formato: 'moneda' },
  { clave: 'diesel_lit', titulo: 'Diesel (L)', formato: 'numero' },
  { clave: 'gasolina_lit', titulo: 'Gasolina (L)', formato: 'numero' },
  { clave: 'orden', titulo: 'Orden', formato: 'texto' },
  { clave: 'introdujo', titulo: 'Introdujo', formato: 'texto' },
  { clave: 'transmite', titulo: 'Transmite', formato: 'texto' },
  { clave: 'rg', titulo: 'RG', formato: 'texto' },
];

export const DEFINICIONES_MANTENIMIENTOS: Record<string, DefinicionInforme> = {
  // Access: "Mant por Emp Año y Mes" (sin MO) y "Mant por Emp Año y Mes1" (MO), fusionados con tipo_mant opcional.
  'mant-emp-periodo': {
    codigo: 'mant-emp-periodo',
    pantalla: 'mantenimientos',
    titulo: 'Mantenimientos de una empresa en un período',
    vista: 'mant_detalle',
    parametros: { empresa: 'obligatorio', desde: 'obligatorio', hasta: 'obligatorio', tipo_mant: 'opcional' },
    filtros: (p) => [...filtroTipo(p), ...igual('id_empresa', p.empresa), ...dateRangeFilters('fecha_inicio', p.desde, p.hasta)],
    columnas: COLUMNAS_EMPRESA_PERIODO,
    ordenFilas: 'fecha_inicio',
    niveles: [],
    sumar: ['horas_empleadas', 'costo_mn', 'costo_mlc', 'diesel_lit', 'gasolina_lit'],
    unidad: 'mantenimientos',
  },
  // Access: "Mant por LSM Año y Mes" (sin MO) y "Mant por LSM Año y Mes1" (MO), fusionados con tipo_mant opcional.
  'mant-senal-periodo': {
    codigo: 'mant-senal-periodo',
    pantalla: 'mantenimientos',
    titulo: 'Mantenimientos de una señal en un período',
    vista: 'mant_detalle',
    parametros: { lsm: 'obligatorio', desde: 'obligatorio', hasta: 'obligatorio', empresa: 'opcional', tipo_mant: 'opcional' },
    filtros: (p) => [
      ...igual('codigo_lsm', p.lsm),
      ...igual('id_empresa', p.empresa),
      ...filtroTipo(p),
      ...dateRangeFilters('fecha_inicio', p.desde, p.hasta),
    ],
    columnas: COLUMNAS_SENAL_PERIODO,
    ordenFilas: 'fecha_inicio',
    niveles: [],
    sumar: ['horas_empleadas', 'costo_mn', 'costo_mlc', 'diesel_lit', 'gasolina_lit'],
    unidad: 'mantenimientos',
  },
  // Access: "Mant1". Fecha inicio se agrega junto a la fecha fin: la lista de campos de Access solo muestra FECHAFIN.
  'mant-senal-historial': {
    codigo: 'mant-senal-historial',
    pantalla: 'mantenimientos',
    titulo: 'Historial de mantenimientos de una señal',
    vista: 'mant_detalle',
    parametros: { lsm: 'obligatorio' },
    filtros: (p) => igual('codigo_lsm', p.lsm),
    columnas: COLUMNAS_EJECUCION,
    ordenFilas: 'fecha_inicio',
    niveles: [],
    sumar: ['costo_mn', 'diesel_lit', 'gasolina_lit'],
    unidad: 'mantenimientos',
  },
  // Access: "Mantenimientos por Fecha". Igualdad por dia completo, porque FECHA puede guardar hora.
  'mant-por-fecha': {
    codigo: 'mant-por-fecha',
    pantalla: 'mantenimientos',
    titulo: 'Mantenimientos de una fecha',
    vista: 'mant_detalle',
    parametros: { fecha: 'obligatorio' },
    filtros: (p) => dateRangeFilters('fecha_inicio', p.fecha, p.fecha),
    columnas: COLUMNAS_EJECUCION.filter((columna) => columna.clave !== 'fecha_finalizacion' && columna.clave !== 'nombre_senal'),
    ordenFilas: 'fecha_inicio',
    niveles: [],
    sumar: ['costo_mn', 'diesel_lit', 'gasolina_lit'],
    unidad: 'mantenimientos',
  },
};
