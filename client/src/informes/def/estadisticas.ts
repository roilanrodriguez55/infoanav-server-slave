import type { ColumnaInforme, DefinicionInforme, Nivel } from '../definiciones';

// Informes de conteo de la pantalla estadisticas. Cada señal es una fila con cantidad = 1; los niveles agrupan y sumar da el conteo.
const ACTIVAS = { column: 'fecha_retirada', op: 'is', value: null } as const;
const BAJAS = { column: 'fecha_retirada', op: 'not_is', value: null } as const;

const nivel = (titulo: string, clave: string, vacio: string): Nivel => ({ titulo, valor: (fila) => String(fila[clave] ?? vacio) });
const EMPRESA = nivel('Empresa', 'empresa', 'Sin empresa');
const ZONA = nivel('Zona', 'zona', 'Sin zona');
const TIPO = nivel('Tipo', 'tipo', 'Sin tipo');
const CIELUM = nivel('Cielum', 'cielum', 'C');
const USUARIO = nivel('Usuario', 'usuario_navegacion', 'Sin usuario');
const CATEGORIA = nivel('Categoría', 'categoria', 'Sin categoría');

const COLUMNAS_SENAL: ColumnaInforme[] = [
  { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
  { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
  { clave: 'empresa', titulo: 'Empresa', formato: 'texto' },
  { clave: 'zona', titulo: 'Zona', formato: 'texto' },
  { clave: 'tipo', titulo: 'Tipo', formato: 'texto' },
  { clave: 'categoria', titulo: 'Categoría', formato: 'texto' },
  { clave: 'cielum', titulo: 'Cielum', formato: 'texto' },
  { clave: 'usuario_navegacion', titulo: 'Usuario', formato: 'texto' },
  { clave: 'cantidad', titulo: 'Cantidad', formato: 'numero' },
];

// Conteo de señales agrupado por los niveles dados; `filtro` elige activas (por defecto) o bajas.
const conteo = (codigo: string, titulo: string, niveles: Nivel[], filtro: typeof ACTIVAS | typeof BAJAS = ACTIVAS): DefinicionInforme => ({
  codigo,
  pantalla: 'estadisticas',
  titulo,
  vista: 'est_senales',
  parametros: {},
  filtros: () => [filtro],
  columnas: COLUMNAS_SENAL,
  ordenFilas: 'codigo_lsm',
  niveles,
  sumar: ['cantidad'],
  unidad: 'señales',
});

export const DEFINICIONES_ESTADISTICAS: Record<string, DefinicionInforme> = {
  'estadisticas-total-senales': conteo('estadisticas-total-senales', 'Cantidad total de señales', [EMPRESA, TIPO]),
  // Access cuenta la tabla Bajas; aqui se toman las señales con fecha de retirada (supuesto a confirmar).
  'estadisticas-total-bajas': conteo('estadisticas-total-bajas', 'Total de bajas', [EMPRESA, TIPO], BAJAS),
  // Incluye la variante "Cantidad de señales C/L por Empresas1", que parece la misma consulta.
  'estadisticas-cl-empresa-tipo': conteo('estadisticas-cl-empresa-tipo', 'Cantidad de señales C/L por empresa y tipo', [EMPRESA, ZONA, CIELUM, TIPO]),
  'estadisticas-cl-usuario': conteo('estadisticas-cl-usuario', 'Señales C/L por usuario, Cielum y ubicación', [USUARIO, CIELUM, TIPO]),
  'estadisticas-usuarios': conteo('estadisticas-usuarios', 'Señales por usuario', [USUARIO, TIPO]),
  'estadisticas-usuarios-cielum': conteo('estadisticas-usuarios-cielum', 'Señales por usuario y Cielum', [USUARIO, CIELUM, TIPO]),
  'estadisticas-usuarios-empresas': conteo('estadisticas-usuarios-empresas', 'Señales por usuario y empresa', [USUARIO, EMPRESA, TIPO]),
  'estadisticas-usuarios-empresas-cielum': conteo('estadisticas-usuarios-empresas-cielum', 'Señales por usuario, empresa y Cielum', [USUARIO, EMPRESA, CIELUM, TIPO]),
  'estadisticas-empresas-usuarios': conteo('estadisticas-empresas-usuarios', 'Señales por empresa y usuario', [EMPRESA, USUARIO, TIPO]),
  'estadisticas-empresas-usuarios-cielum': conteo('estadisticas-empresas-usuarios-cielum', 'Señales por empresa, usuario y Cielum', [EMPRESA, USUARIO, CIELUM, TIPO]),
  // Familia de categoria: el agrupamiento por categoria es un supuesto (Access no lo confirma).
  'estadisticas-categoria': conteo('estadisticas-categoria', 'Señales por categoría', [CATEGORIA]),
  'estadisticas-categoria-tipo': conteo('estadisticas-categoria-tipo', 'Señales por categoría y tipo', [CATEGORIA, TIPO]),
  'estadisticas-empresa-tipo-categoria-cl': conteo('estadisticas-empresa-tipo-categoria-cl', 'Señales por empresa, tipo, categoría y C/L', [EMPRESA, TIPO, CATEGORIA, CIELUM]),
  'estadisticas-baterias': {
    codigo: 'estadisticas-baterias',
    pantalla: 'estadisticas',
    titulo: 'Baterías instaladas',
    vista: 'est_baterias',
    parametros: {},
    // Access agrupa por TIPOBATERIA; aqui es el tipo de equipamiento "Batería" (supuesto).
    filtros: () => [{ column: 'tipo_equipamiento', op: 'eq', value: 'Batería' }],
    columnas: [
      { clave: 'codigo_lsm', titulo: 'Código', formato: 'texto' },
      { clave: 'nombre_senal', titulo: 'Nombre', formato: 'texto' },
      { clave: 'tipo_equipamiento', titulo: 'Tipo', formato: 'texto' },
      { clave: 'num_inventario', titulo: 'Nº inventario', formato: 'texto' },
      { clave: 'cantidad', titulo: 'Cantidad', formato: 'numero' },
    ],
    ordenFilas: 'codigo_lsm',
    niveles: [EMPRESA],
    sumar: ['cantidad'],
    unidad: 'baterías',
  },
};
