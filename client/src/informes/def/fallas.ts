import { dateRangeFilters, type Filter } from '@/lib/postgrest';
import type { ColumnaInforme, DefinicionInforme, Nivel, Parametros } from '../definiciones';

// Vista: api.v_inf_fallas_detalle (migracion 20261212100000_vistas_informes_fallas_2).
const VISTA = 'fallas_detalle';

const porEmpresa = (p: Parametros): Filter[] => (p.empresa ? [{ column: 'id_empresa', op: 'eq', value: p.empresa }] : []);

const nivelZona: Nivel = { titulo: 'Zona', valor: (fila) => String(fila.zona ?? 'Sin zona') };
const nivelEmpresa: Nivel = { titulo: 'Empresa', valor: (fila) => String(fila.empresa ?? 'Sin empresa') };
const nivelTipoFalla: Nivel = { titulo: 'Tipo de falla', valor: (fila) => String(fila.tipo_falla ?? 'Sin tipo') };
const nivelAnio: Nivel = { titulo: 'Año', valor: (fila) => String(fila.fecha_falla).slice(0, 4) };

const ultimoDia = (anio: number, mes: number): number => new Date(anio, mes, 0).getDate();

const COLUMNAS_DISPO: ColumnaInforme[] = [
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'estacion', titulo: 'Estación', formato: 'texto' },
  { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
  { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
  { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
  { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
  { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
  { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
  { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
  { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
];

const COLUMNAS_CATEGORIA: ColumnaInforme[] = [
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'estacion', titulo: 'Estación', formato: 'texto' },
  { clave: 'zona', titulo: 'Zona', formato: 'texto' },
  { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
  { clave: 'modelo', titulo: 'Modelo', formato: 'texto' },
  { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
  { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
  { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
  { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
  { clave: 'reporto', titulo: 'Reportó', formato: 'texto' },
  { clave: 'rescatada', titulo: 'Rescatada', formato: 'texto' },
  { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
  { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
  { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
];

const COLUMNAS_ANALISIS: ColumnaInforme[] = [
  { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
  { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'zona', titulo: 'Zona', formato: 'texto' },
  { clave: 'estacion', titulo: 'Estación', formato: 'texto' },
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
  { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
  { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
  { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
  { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
  { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
];

const COLUMNAS_TIPO_PERIODO: ColumnaInforme[] = [
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
  { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
  { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
  { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
  { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
  { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
  { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
];

const COLUMNAS_ORIGEN: ColumnaInforme[] = [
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
];

const COLUMNAS_FALLA_SENAL: ColumnaInforme[] = [
  { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
  { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
  { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
  { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
  { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
  { clave: 'origen_falla', titulo: 'Origen', formato: 'texto' },
  { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
];

const COLUMNAS_LISTADO: ColumnaInforme[] = [
  { clave: 'estacion', titulo: 'Estación', formato: 'texto' },
  { clave: 'rg', titulo: 'RG', formato: 'texto' },
  { clave: 'transmite', titulo: 'Transmite', formato: 'texto' },
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
  { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
  { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
  { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
  { clave: 'reporto', titulo: 'Reportó', formato: 'texto' },
  { clave: 'fecha_pronostico_restablecer', titulo: 'Fecha próxima', formato: 'fechahora' },
];

const dispPronostico = (grupo: number): DefinicionInforme => ({
  codigo: `fallas-dispon-pron-${grupo}cat`,
  pantalla: 'fallas',
  titulo: `Fallas de la categoría ${grupo} (${grupo}A a ${grupo}D)`,
  vista: VISTA,
  parametros: { desde: 'obligatorio', hasta: 'obligatorio' },
  filtros: (p) => [
    { column: 'categoria', op: 'in', value: ['A', 'B', 'C', 'D'].map((letra) => `${grupo}${letra}`) },
    ...dateRangeFilters('fecha_falla', p.desde, p.hasta),
  ],
  columnas: COLUMNAS_CATEGORIA,
  ordenFilas: 'fecha_falla',
  niveles: [],
  sumar: ['duracion_horas'],
  unidad: 'fallas',
});

export const DEFINICIONES_FALLAS: Record<string, DefinicionInforme> = {
  'fallas-dispo-empresa-periodo': {
    codigo: 'fallas-dispo-empresa-periodo',
    pantalla: 'fallas',
    titulo: 'Disponibilidad de una empresa en un período',
    vista: VISTA,
    parametros: { empresa: 'obligatorio', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [...porEmpresa(p), ...dateRangeFilters('fecha_falla', p.desde, p.hasta)],
    columnas: COLUMNAS_DISPO,
    ordenFilas: 'fecha_falla',
    niveles: [nivelZona],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-dispo-empresa-cerradas': {
    codigo: 'fallas-dispo-empresa-cerradas',
    pantalla: 'fallas',
    titulo: 'Disponibilidad de una empresa en un período (fallas restablecidas en el período)',
    vista: VISTA,
    parametros: { empresa: 'obligatorio', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [
      ...porEmpresa(p),
      ...dateRangeFilters('fecha_falla', p.desde, p.hasta),
      ...dateRangeFilters('fecha_restablecer', p.desde, p.hasta),
    ],
    columnas: COLUMNAS_DISPO,
    ordenFilas: 'fecha_falla',
    niveles: [nivelZona],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-zona-periodo': {
    codigo: 'fallas-zona-periodo',
    pantalla: 'fallas',
    titulo: 'Fallas de una zona de navegación en un período',
    vista: VISTA,
    parametros: { zona: 'obligatorio', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [{ column: 'id_zona', op: 'eq', value: p.zona ?? '' }, ...dateRangeFilters('fecha_falla', p.desde, p.hasta)],
    columnas: COLUMNAS_DISPO,
    ordenFilas: 'fecha_falla',
    niveles: [nivelEmpresa],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-anio-mes': {
    codigo: 'fallas-anio-mes',
    pantalla: 'fallas',
    titulo: 'Fallas de un año o de un mes',
    vista: VISTA,
    parametros: { anio: 'obligatorio', mes: 'opcional' },
    filtros: (p) => {
      const anio = Number(p.anio);
      if (!p.mes) return dateRangeFilters('fecha_falla', `${anio}-01-01`, `${anio}-12-31`);
      const mes = Number(p.mes);
      const mm = String(mes).padStart(2, '0');
      return dateRangeFilters('fecha_falla', `${anio}-${mm}-01`, `${anio}-${mm}-${ultimoDia(anio, mes)}`);
    },
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
      { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
      { clave: 'zona', titulo: 'Zona', formato: 'texto' },
      { clave: 'estacion', titulo: 'Estación', formato: 'texto' },
      { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
      { clave: 'fecha_pronostico_restablecer', titulo: 'Fecha próxima', formato: 'fechahora' },
      { clave: 'anar', titulo: 'ANA que reporta', formato: 'texto' },
    ],
    ordenFilas: 'fecha_falla',
    niveles: [],
    sumar: [],
    unidad: 'fallas',
  },
  'fallas-analisis-tipo': {
    codigo: 'fallas-analisis-tipo',
    pantalla: 'fallas',
    titulo: 'Fallas por tipo para análisis',
    vista: VISTA,
    parametros: { tipo_falla: 'obligatorio', empresa: 'opcional', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [{ column: 'id_tipo_falla', op: 'eq', value: p.tipo_falla ?? '' }, ...porEmpresa(p), ...dateRangeFilters('fecha_falla', p.desde, p.hasta)],
    columnas: COLUMNAS_ANALISIS,
    ordenFilas: 'fecha_falla',
    niveles: [],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-tipo-periodo': {
    codigo: 'fallas-tipo-periodo',
    pantalla: 'fallas',
    titulo: 'Fallas por tipo y año',
    vista: VISTA,
    parametros: { tipo_falla: 'opcional', empresa: 'opcional', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [
      ...(p.tipo_falla ? [{ column: 'id_tipo_falla', op: 'eq' as const, value: p.tipo_falla }] : []),
      ...porEmpresa(p),
      ...dateRangeFilters('fecha_falla', p.desde, p.hasta),
    ],
    columnas: COLUMNAS_TIPO_PERIODO,
    ordenFilas: 'fecha_falla',
    niveles: [nivelTipoFalla, nivelAnio],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-origen-periodo': {
    codigo: 'fallas-origen-periodo',
    pantalla: 'fallas',
    titulo: 'Fallas por origen en un período',
    vista: VISTA,
    parametros: { origen_falla: 'obligatorio', empresa: 'opcional', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [{ column: 'id_origen_falla', op: 'eq', value: p.origen_falla ?? '' }, ...porEmpresa(p), ...dateRangeFilters('fecha_falla', p.desde, p.hasta)],
    columnas: COLUMNAS_ORIGEN,
    ordenFilas: 'fecha_falla',
    niveles: [nivelEmpresa],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-senal-restablecidas': {
    codigo: 'fallas-senal-restablecidas',
    pantalla: 'fallas',
    titulo: 'Fallas de una señal anteriores al período y restablecidas en él',
    vista: VISTA,
    parametros: { lsm: 'obligatorio', desde: 'obligatorio', hasta: 'obligatorio' },
    filtros: (p) => [
      { column: 'codigo_lsm', op: 'eq', value: p.lsm ?? '' },
      { column: 'fecha_falla', op: 'lte', value: `${p.desde}T00:00:00` },
      ...dateRangeFilters('fecha_restablecer', p.desde, p.hasta),
    ],
    columnas: COLUMNAS_FALLA_SENAL,
    ordenFilas: 'fecha_falla',
    niveles: [],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
    encabezado: (filas, p) => {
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
    },
  },
  'fallas-todas-empresas': {
    codigo: 'fallas-todas-empresas',
    pantalla: 'fallas',
    titulo: 'Fallas de todas las señales con su duración',
    vista: VISTA,
    parametros: {},
    filtros: () => [],
    columnas: COLUMNAS_DISPO,
    ordenFilas: 'fecha_falla',
    niveles: [nivelEmpresa],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  'fallas-senal-listado': {
    codigo: 'fallas-senal-listado',
    pantalla: 'fallas',
    titulo: 'Listado de fallas de señales (por señal, período o ambos)',
    vista: VISTA,
    parametros: { lsm: 'opcional', desde: 'opcional', hasta: 'opcional' },
    filtros: (p) => [
      ...(p.lsm ? [{ column: 'codigo_lsm', op: 'eq' as const, value: p.lsm }] : []),
      ...dateRangeFilters('fecha_falla', p.desde, p.hasta),
    ],
    columnas: COLUMNAS_LISTADO,
    ordenFilas: 'codigo_lsm',
    niveles: [],
    sumar: [],
    unidad: 'fallas',
  },
  'fallas-senal-fs-dia': {
    codigo: 'fallas-senal-fs-dia',
    pantalla: 'fallas',
    titulo: 'Señales fuera de servicio de un día',
    vista: VISTA,
    parametros: { fecha: 'obligatorio' },
    // Access compara FECH con la fecha pedida; aqui se toma el dia completo (supuesto a confirmar).
    filtros: (p) => dateRangeFilters('fecha_falla', p.fecha, p.fecha),
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'zona', titulo: 'Zona', formato: 'texto' },
      { clave: 'tipo_senal', titulo: 'Tipo', formato: 'texto' },
      { clave: 'modelo', titulo: 'Modelo', formato: 'texto' },
      { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
      { clave: 'fecha_falla', titulo: 'Fecha falla', formato: 'fechahora' },
      { clave: 'fecha_restablecer', titulo: 'Restablecimiento', formato: 'fechahora' },
      { clave: 'duracion_horas', titulo: 'Duración (h)', formato: 'horas' },
      { clave: 'reporto', titulo: 'Reportó', formato: 'texto' },
      { clave: 'rescatada', titulo: 'Rescatada', formato: 'texto' },
      { clave: 'tipo_falla', titulo: 'Tipo de falla', formato: 'texto' },
      { clave: 'causa_de_falla', titulo: 'Causa', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
      { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
      { clave: 'estacion', titulo: 'Estación', formato: 'texto' },
    ],
    ordenFilas: 'codigo_lsm',
    niveles: [],
    sumar: ['duracion_horas'],
    unidad: 'fallas',
  },
  ...Object.fromEntries([1, 2, 3].map((grupo) => [`fallas-dispon-pron-${grupo}cat`, dispPronostico(grupo)])),
};
