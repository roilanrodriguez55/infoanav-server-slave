import type { ColumnaInforme, DefinicionInforme, Nivel, Parametros } from '../definiciones';
import type { Filter } from '@/lib/postgrest';

// Segunda tanda de informes de equipamiento (baterias, bombillos, destelladores, linternas, paneles, estructura).
// Un informe por tipo de equipo: las variantes de Access por estado de servicio (F/S, 1, 2) se agrupan por estado.

const porEmpresa = (p: Parametros): Filter[] => (p.empresa ? [{ column: 'id_empresa', op: 'eq', value: p.empresa }] : []);

const porEstado: Nivel = { titulo: 'Estado', valor: (fila) => (fila.fuera_servicio ? 'Fuera de servicio' : 'En servicio') };

const COLUMNAS_RESERVA: ColumnaInforme[] = [
  { clave: 'numero_inventario', titulo: 'Inventario', formato: 'texto' },
  { clave: 'modelo', titulo: 'Modelo', formato: 'texto' },
  { clave: 'codigo_lsm_inicial', titulo: 'Código LSM inicial', formato: 'texto' },
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'ubicacion', titulo: 'Ubicación', formato: 'texto' },
  { clave: 'inicio_servicio', titulo: 'Inicio de servicio', formato: 'texto' },
  { clave: 'vida_util', titulo: 'Vida útil (días)', formato: 'numero' },
  { clave: 'garantia', titulo: 'Garantía', formato: 'texto' },
  { clave: 'proveedor', titulo: 'Proveedor', formato: 'texto' },
  { clave: 'observaciones', titulo: 'Observaciones', formato: 'texto' },
];

function informeReserva(slug: string, titulo: string, tipo: string): DefinicionInforme {
  return {
    codigo: `equipamiento-${slug}`,
    pantalla: 'equipamiento',
    titulo,
    vista: 'equipos_reserva',
    parametros: { empresa: 'opcional' },
    filtros: (p) => [{ column: 'tipo_equipo', op: 'eq', value: tipo }, ...porEmpresa(p)],
    columnas: COLUMNAS_RESERVA,
    ordenFilas: 'numero_inventario',
    niveles: [porEstado],
    sumar: [],
    unidad: 'equipos',
  };
}

const informes = [
  informeReserva('baterias-reserva', 'Baterías de reserva', 'Batería'),
  informeReserva('bombillos-reserva', 'Bombillos de reserva', 'Bombillo'),
  informeReserva('destelladores-reserva', 'Destelladores de reserva', 'Destellador'),
  informeReserva('linternas-reserva', 'Linternas de reserva', 'Linterna'),
  informeReserva('paneles-reserva', 'Paneles solares de reserva', 'Panel solar'),
  informeReserva('estructuras-reserva', 'Estaciones de reserva (estructuras)', 'Estructura'),
];

export const DEFINICIONES_EQUIPAMIENTO_B: Record<string, DefinicionInforme> = Object.fromEntries(informes.map((d) => [d.codigo, d]));
