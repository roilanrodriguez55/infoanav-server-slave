import type { ColumnaInforme, DefinicionInforme, Parametros } from '../definiciones';
import type { FilaVista } from '@/services/api/informesApi';
import { dateRangeFilters } from '@/lib/postgrest';

// Informes de la pantalla hechos, segun docs/reportes 21 y 60 (Filtro de Hechos de Access).
const COLUMNAS_HECHO: ColumnaInforme[] = [
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'zona', titulo: 'Zona', formato: 'texto' },
  { clave: 'fecha', titulo: 'Fecha', formato: 'fechahora' },
  { clave: 'hecho', titulo: 'Hecho', formato: 'texto' },
  { clave: 'reporta', titulo: 'Reporta', formato: 'texto' },
  { clave: 'medidas', titulo: 'Medidas', formato: 'texto' },
  { clave: 'perdidas', titulo: 'Pérdidas', formato: 'texto' },
  { clave: 'costo_mn', titulo: 'Costo MN', formato: 'moneda' },
  { clave: 'costo_mlc', titulo: 'Costo MLC', formato: 'moneda' },
  { clave: 'concluso', titulo: 'Concluso', formato: 'texto' },
];

const porEmpresa = (p: Parametros) => (p.empresa ? [{ column: 'id_empresa', op: 'eq' as const, value: p.empresa }] : []);
const porLsm = (p: Parametros) => (p.lsm ? [{ column: 'codigo_lsm', op: 'eq' as const, value: p.lsm }] : []);
const porAnio = (p: Parametros) => (p.anio ? dateRangeFilters('fecha', `${p.anio}-01-01`, `${p.anio}-12-31`) : []);

// Encabezado de la señal, tomado del primer hecho. Sin hechos solo queda el código.
const encabezadoSenal = (filas: FilaVista[], p: Parametros): [string, string][] => {
  const fila = filas[0];
  if (!fila) return [['Código LSM', p.lsm ?? '']];
  return [
    ['Código LSM', String(fila.codigo_lsm)],
    ['Nombre', String(fila.nombre_senal ?? '')],
    ['Empresa', String(fila.empresa ?? '')],
    ['Zona', String(fila.zona ?? '')],
    ['Estación', String(fila.estacion ?? '')],
  ];
};

export const DEFINICIONES_HECHOS: Record<string, DefinicionInforme> = {
  'hechos-pendientes': {
    codigo: 'hechos-pendientes',
    pantalla: 'hechos',
    titulo: 'Hechos pendientes',
    vista: 'hechos',
    parametros: {},
    filtros: () => [{ column: 'concluso', op: 'eq', value: false }],
    columnas: [{ clave: 'empresa', titulo: 'Empresa', formato: 'texto' }, ...COLUMNAS_HECHO],
    ordenFilas: 'fecha',
    niveles: [],
    sumar: ['costo_mn', 'costo_mlc'],
    unidad: 'hechos',
  },
  // Con año cubre tambien "Hechos Vand por Año" de Access.
  'hechos-vandalicos-empresa': {
    codigo: 'hechos-vandalicos-empresa',
    pantalla: 'hechos',
    titulo: 'Hechos vandálicos por empresa',
    vista: 'hechos',
    parametros: { empresa: 'obligatorio', anio: 'opcional' },
    filtros: (p) => [{ column: 'vandalico', op: 'eq', value: true }, ...porEmpresa(p), ...porAnio(p)],
    columnas: COLUMNAS_HECHO,
    ordenFilas: 'fecha',
    niveles: [],
    sumar: ['costo_mn', 'costo_mlc'],
    unidad: 'hechos',
  },
  'hechos-empresa-anio': {
    codigo: 'hechos-empresa-anio',
    pantalla: 'hechos',
    titulo: 'Hechos por empresa y año',
    vista: 'hechos',
    parametros: { empresa: 'obligatorio', anio: 'obligatorio' },
    filtros: (p) => [...porEmpresa(p), ...porAnio(p)],
    columnas: COLUMNAS_HECHO,
    ordenFilas: 'fecha',
    niveles: [],
    sumar: ['costo_mn', 'costo_mlc'],
    unidad: 'hechos',
  },
  'hechos-por-fecha': {
    codigo: 'hechos-por-fecha',
    pantalla: 'hechos',
    titulo: 'Hechos de una fecha',
    vista: 'hechos',
    parametros: { fecha: 'obligatorio' },
    filtros: (p) => dateRangeFilters('fecha', p.fecha, p.fecha),
    columnas: [{ clave: 'empresa', titulo: 'Empresa', formato: 'texto' }, ...COLUMNAS_HECHO],
    ordenFilas: 'fecha',
    niveles: [],
    sumar: ['costo_mn', 'costo_mlc'],
    unidad: 'hechos',
  },
  'hechos-parte-senal': {
    codigo: 'hechos-parte-senal',
    pantalla: 'hechos',
    titulo: 'Parte de hechos de una señal',
    vista: 'hechos',
    parametros: { lsm: 'obligatorio' },
    filtros: (p) => porLsm(p),
    columnas: [
      { clave: 'fecha', titulo: 'Fecha', formato: 'fechahora' },
      { clave: 'hecho', titulo: 'Hecho', formato: 'texto' },
      { clave: 'medidas', titulo: 'Medidas', formato: 'texto' },
      { clave: 'perdidas', titulo: 'Pérdidas', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
      { clave: 'fecha_conclusion', titulo: 'Fecha de conclusión', formato: 'fechahora' },
    ],
    ordenFilas: 'fecha',
    niveles: [],
    sumar: [],
    unidad: 'hechos',
    encabezado: encabezadoSenal,
  },
};
