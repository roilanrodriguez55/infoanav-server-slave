import { dateRangeFilters, type Filter } from '@/lib/postgrest';
import type { FilaVista } from '@/services/api/informesApi';
import type { DefinicionInforme, Nivel, Parametros } from '../definiciones';

const porLsm = (p: Parametros): Filter[] => (p.lsm ? [{ column: 'codigo_lsm', op: 'eq', value: p.lsm }] : []);
const porEmpresa = (p: Parametros): Filter[] => (p.empresa ? [{ column: 'id_empresa', op: 'eq', value: p.empresa }] : []);
// Mes y año se traducen a rango de fechas: el primer y el ultimo dia del mes.
const porAnioMes = (p: Parametros): Filter[] => {
  if (!p.anio || !p.mes) return [];
  const ultimo = new Date(Date.UTC(Number(p.anio), Number(p.mes), 0)).toISOString().slice(0, 10);
  return dateRangeFilters('fecha_plan', `${p.anio}-${p.mes.padStart(2, '0')}-01`, ultimo);
};

// Encabezado con los datos de la señal, tomados de la primera fila del plan. Sin filas solo queda el código.
const encabezadoSenal = (filas: FilaVista[], p: Parametros): [string, string][] => {
  const fila = filas[0];
  if (!fila) return [['Código LSM', p.lsm ?? '']];
  return [
    ['Código LSM', String(fila.codigo_lsm)],
    ['Nombre', String(fila.nombre_senal ?? '')],
    ['Empresa', String(fila.empresa ?? '')],
    ['Zona', String(fila.zona ?? '')],
    ['Categoría', String(fila.categoria ?? '')],
    ['Tipo', String(fila.tipo_senal ?? '')],
    ['Modelo', String(fila.modelo ?? '')],
  ];
};

const nivelEmpresa: Nivel = { titulo: 'Empresa', valor: (fila) => String(fila.empresa ?? 'Sin empresa') };

export const DEFINICIONES_PLAN: Record<string, DefinicionInforme> = {
  'plan-senal': {
    codigo: 'plan-senal',
    pantalla: 'plan',
    titulo: 'Plan de mantenimiento de una señal',
    vista: 'plan',
    parametros: { lsm: 'obligatorio' },
    filtros: porLsm,
    columnas: [
      { clave: 'fecha_plan', titulo: 'Fecha mant', formato: 'fechahora' },
      { clave: 'tipo_mant', titulo: 'Tipo', formato: 'texto' },
      { clave: 'trabajo_medios', titulo: 'Trabajo', formato: 'texto' },
      { clave: 'fecha_cumplida', titulo: 'Fecha cumplida', formato: 'fechahora' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
    ],
    ordenFilas: 'fecha_plan',
    niveles: [],
    sumar: [],
    unidad: 'planes',
    encabezado: encabezadoSenal,
  },
  'plan-periodo': {
    codigo: 'plan-periodo',
    pantalla: 'plan',
    titulo: 'Plan de mantenimiento por período',
    vista: 'plan',
    parametros: { desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => dateRangeFilters('fecha_plan', p.desde, p.hasta),
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'zona', titulo: 'Zona', formato: 'texto' },
      { clave: 'tipo_mant', titulo: 'Tipo', formato: 'texto' },
      { clave: 'fecha_plan', titulo: 'Fecha mant', formato: 'fechahora' },
      { clave: 'fecha_cumplida', titulo: 'Fecha cumplida', formato: 'fechahora' },
      { clave: 'trabajo_medios', titulo: 'Trabajo', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
    ],
    ordenFilas: 'fecha_plan',
    niveles: [nivelEmpresa],
    sumar: [],
    unidad: 'planes',
  },
  'plan-anio-mes': {
    codigo: 'plan-anio-mes',
    pantalla: 'plan',
    titulo: 'Plan de mantenimiento por año y mes',
    vista: 'plan',
    parametros: { anio: 'obligatorio', mes: 'obligatorio', empresa: 'opcional' },
    filtros: (p) => [...porAnioMes(p), ...porEmpresa(p)],
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
      { clave: 'zona', titulo: 'Zona', formato: 'texto' },
      { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
      { clave: 'tipo_senal', titulo: 'Tipo señal', formato: 'texto' },
      { clave: 'modelo', titulo: 'Modelo', formato: 'texto' },
      { clave: 'tipo_mant', titulo: 'Tipo mant', formato: 'texto' },
      { clave: 'fecha_plan', titulo: 'Fecha mant', formato: 'fechahora' },
      { clave: 'fecha_cumplida', titulo: 'Fecha cumplida', formato: 'fechahora' },
      { clave: 'trabajo_medios', titulo: 'Trabajo', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
    ],
    ordenFilas: 'fecha_plan',
    niveles: [],
    sumar: [],
    unidad: 'planes',
  },
};
