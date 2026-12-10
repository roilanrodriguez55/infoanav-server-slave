import type { DefinicionInforme, Nivel, Parametros } from '../definiciones';
import type { Filter } from '@/lib/postgrest';

const porEmpresa = (p: Parametros): Filter[] => (p.empresa ? [{ column: 'id_empresa', op: 'eq', value: p.empresa }] : []);

// Equipos agrupados por tipo de equipo, como los informes de baterias y bombillos de Access.
const porTipo: Nivel = { titulo: 'Tipo de equipo', valor: (fila) => String(fila.tipo_equipo ?? 'Sin tipo') };

const COLUMNAS_EQUIPO = [
  { clave: 'numero_inventario', titulo: 'Inventario', formato: 'texto' as const },
  { clave: 'modelo', titulo: 'Modelo', formato: 'texto' as const },
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' as const },
  { clave: 'codigo_lsm', titulo: 'Código LSM', formato: 'texto' as const },
  { clave: 'ubicacion', titulo: 'Ubicación', formato: 'texto' as const },
  { clave: 'inicio_servicio', titulo: 'Inicio de servicio', formato: 'texto' as const },
  { clave: 'vida_util', titulo: 'Vida útil (días)', formato: 'numero' as const },
];

export const DEFINICIONES_EQUIPAMIENTO: Record<string, DefinicionInforme> = {
  'equipamiento-plantas-empresa': {
    codigo: 'equipamiento-plantas-empresa',
    pantalla: 'equipamiento',
    titulo: 'Grupos electrógenos de una empresa',
    vista: 'plantas',
    // Access pide la empresa al abrir el informe (Emp3).
    parametros: { empresa: 'obligatorio' },
    filtros: (p) => porEmpresa(p),
    columnas: [
      { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
      { clave: 'faro', titulo: 'Faro', formato: 'texto' },
      { clave: 'numero', titulo: 'Número', formato: 'texto' },
      { clave: 'marca', titulo: 'Marca', formato: 'texto' },
      { clave: 'modelo', titulo: 'Modelo', formato: 'texto' },
      { clave: 'potencia', titulo: 'Potencia', formato: 'texto' },
      { clave: 'inventario', titulo: 'Inventario', formato: 'texto' },
      { clave: 'consumo', titulo: 'Consumo', formato: 'texto' },
      { clave: 'voltaje', titulo: 'Voltaje', formato: 'texto' },
      { clave: 'frecuencia', titulo: 'Frecuencia', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
    ],
    ordenFilas: 'numero',
    niveles: [],
    sumar: [],
    unidad: 'grupos electrógenos',
  },
  'equipamiento-planta-una': {
    codigo: 'equipamiento-planta-una',
    pantalla: 'equipamiento',
    titulo: 'Ficha de grupos electrógenos de una empresa',
    vista: 'equipamiento_planta_ficha',
    // Access pide la empresa (Emp3). El control Cuadro combinado4 no se identifico, asi que no se filtra por planta.
    parametros: { empresa: 'obligatorio' },
    filtros: (p) => porEmpresa(p),
    columnas: [
      { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
      { clave: 'faro', titulo: 'Faro', formato: 'texto' },
      { clave: 'numero', titulo: 'Número', formato: 'texto' },
      { clave: 'marca', titulo: 'Marca', formato: 'texto' },
      { clave: 'modelo', titulo: 'Modelo', formato: 'texto' },
      { clave: 'potencia', titulo: 'Potencia', formato: 'texto' },
      { clave: 'inventario', titulo: 'Inventario', formato: 'texto' },
      { clave: 'consumo', titulo: 'Consumo', formato: 'texto' },
      { clave: 'voltaje', titulo: 'Voltaje', formato: 'texto' },
      { clave: 'frecuencia', titulo: 'Frecuencia', formato: 'texto' },
      { clave: 'serie', titulo: 'Serie', formato: 'texto' },
      { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
    ],
    ordenFilas: 'numero',
    niveles: [],
    sumar: [],
    unidad: 'grupos electrógenos',
  },
  'equipamiento-plantas-fs': {
    codigo: 'equipamiento-plantas-fs',
    pantalla: 'equipamiento',
    titulo: 'Grupos electrógenos fuera de servicio',
    vista: 'equipamiento_plantas_fs',
    // Access no tiene WHERE: lista cada alistamiento de planta (fecha de salida y de restablecimiento).
    parametros: {},
    filtros: () => [],
    columnas: [
      { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
      { clave: 'codigo_lsm', titulo: 'Código LSM', formato: 'texto' },
      { clave: 'faro', titulo: 'Faro', formato: 'texto' },
      { clave: 'numero', titulo: 'Número', formato: 'texto' },
      { clave: 'fecha_fs', titulo: 'Fecha fuera de servicio', formato: 'fechahora' },
      { clave: 'fecha_restablecimiento', titulo: 'Restablecimiento', formato: 'fechahora' },
      { clave: 'causa', titulo: 'Causa', formato: 'texto' },
    ],
    ordenFilas: 'fecha_fs',
    niveles: [],
    sumar: [],
    unidad: 'alistamientos',
  },
  'equipamiento-inventario': {
    codigo: 'equipamiento-inventario',
    pantalla: 'equipamiento',
    titulo: 'Inventario de equipos por tipo',
    vista: 'equipos',
    parametros: {},
    filtros: () => [],
    columnas: [
      ...COLUMNAS_EQUIPO,
      { clave: 'fuera_servicio', titulo: 'Fuera de servicio', formato: 'texto' },
      { clave: 'dias_vida_restantes', titulo: 'Días restantes', formato: 'numero' },
    ],
    ordenFilas: 'numero_inventario',
    niveles: [porTipo],
    sumar: [],
    unidad: 'equipos',
  },
  'equipamiento-en-servicio-vigentes': {
    codigo: 'equipamiento-en-servicio-vigentes',
    pantalla: 'equipamiento',
    titulo: 'Equipos en servicio dentro de su vida útil',
    vista: 'equipos',
    parametros: {},
    // Sin vida util registrada no hay tiempo que contar, por eso el filtro de dias excluye los nulos.
    filtros: () => [
      { column: 'fuera_servicio', op: 'eq', value: false },
      { column: 'dias_vida_restantes', op: 'gte', value: 0 },
    ],
    columnas: [...COLUMNAS_EQUIPO, { clave: 'dias_vida_restantes', titulo: 'Días que le quedan', formato: 'numero' }],
    ordenFilas: 'numero_inventario',
    niveles: [porTipo],
    sumar: [],
    unidad: 'equipos',
  },
  'equipamiento-en-servicio-vencidos': {
    codigo: 'equipamiento-en-servicio-vencidos',
    pantalla: 'equipamiento',
    titulo: 'Equipos en servicio fuera de su vida útil',
    vista: 'equipos',
    parametros: {},
    // Son las candidatas a cambio: en servicio y con la vida util vencida.
    filtros: () => [
      { column: 'fuera_servicio', op: 'eq', value: false },
      { column: 'dias_vida_restantes', op: 'lt', value: 0 },
    ],
    columnas: [...COLUMNAS_EQUIPO, { clave: 'dias_vencidos', titulo: 'Días vencidos', formato: 'numero' }],
    ordenFilas: 'numero_inventario',
    niveles: [porTipo],
    sumar: [],
    unidad: 'equipos',
  },
  'equipamiento-fuera-servicio': {
    codigo: 'equipamiento-fuera-servicio',
    pantalla: 'equipamiento',
    titulo: 'Equipos fuera de servicio',
    vista: 'equipos',
    parametros: {},
    filtros: () => [{ column: 'fuera_servicio', op: 'eq', value: true }],
    columnas: [...COLUMNAS_EQUIPO, { clave: 'dias_vida_restantes', titulo: 'Días restantes', formato: 'numero' }],
    ordenFilas: 'numero_inventario',
    niveles: [porTipo],
    sumar: [],
    unidad: 'equipos',
  },
};
