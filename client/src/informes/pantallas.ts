// Pantallas con informes y la ruta de su listado: el boton Volver del informe siempre regresa ahi.
export type Pantalla =
  | 'senales'
  | 'fallas'
  | 'mantenimientos'
  | 'plan'
  | 'hechos'
  | 'equipamiento'
  | 'flota'
  | 'documentacion'
  | 'estadisticas';

export const LISTAS: Record<Pantalla, string> = {
  senales: '/gestion-senales',
  fallas: '/gestion-fallas',
  mantenimientos: '/gestion-mant',
  plan: '/plan-mantenimiento',
  hechos: '/hechos',
  equipamiento: '/equipamiento',
  flota: '/flota',
  documentacion: '/documentacion',
  estadisticas: '/estadisticas',
};
