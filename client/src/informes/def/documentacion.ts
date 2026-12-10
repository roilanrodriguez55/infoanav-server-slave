import type { ColumnaInforme, DefinicionInforme } from '../definiciones';

// Informes de la pantalla documentacion. Basados en "Filtro de Libros" y "Filtro de Prestamos" de Access.
// "Listado de Libros" de Access se fusiona en "Libros": sus columnas son las mismas.
// Genero de Access no existe en la BD: pendiente. El filtro de Libros por tema, editorial, idioma y nombre
// no sale de Access (la consulta no lo aplica), es una extension pedida; coincidencia parcial sin distinguir mayusculas.

const COLUMNAS_LIBRO: ColumnaInforme[] = [
  { clave: 'titulo', titulo: 'Título', formato: 'texto' },
  { clave: 'tema', titulo: 'Tema', formato: 'texto' },
  { clave: 'autor_nombre', titulo: 'Nombre autor', formato: 'texto' },
  { clave: 'autor_apellidos', titulo: 'Apellidos autor', formato: 'texto' },
  { clave: 'tipo_documento', titulo: 'Tipo documento', formato: 'texto' },
  { clave: 'ano_publicacion', titulo: 'Año', formato: 'texto' },
  { clave: 'editorial', titulo: 'Editorial', formato: 'texto' },
  { clave: 'paginas', titulo: 'Páginas', formato: 'texto' },
  { clave: 'nivel', titulo: 'Nivel', formato: 'texto' },
  { clave: 'idioma', titulo: 'Idioma', formato: 'texto' },
  { clave: 'codigo', titulo: 'Código', formato: 'texto' },
  { clave: 'notas', titulo: 'Notas', formato: 'texto' },
];

export const DEFINICIONES_DOCUMENTACION: Record<string, DefinicionInforme> = {
  'documentacion-libros': {
    codigo: 'documentacion-libros',
    pantalla: 'documentacion',
    titulo: 'Catálogo de libros',
    vista: 'libros',
    parametros: { tema: 'opcional', editorial: 'opcional', idioma: 'opcional', nombre: 'opcional' },
    filtros: (p) => [
      ...(p.tema ? [{ column: 'tema', op: 'ilike' as const, value: p.tema }] : []),
      ...(p.editorial ? [{ column: 'editorial', op: 'ilike' as const, value: p.editorial }] : []),
      ...(p.idioma ? [{ column: 'idioma', op: 'ilike' as const, value: p.idioma }] : []),
      ...(p.nombre ? [{ column: 'autor_completo', op: 'ilike' as const, value: p.nombre }] : []),
    ],
    columnas: COLUMNAS_LIBRO,
    ordenFilas: 'titulo',
    niveles: [],
    sumar: [],
    unidad: 'libros',
  },
  'documentacion-prestamos': {
    codigo: 'documentacion-prestamos',
    pantalla: 'documentacion',
    titulo: 'Historial de préstamos',
    vista: 'prestamos',
    parametros: {},
    filtros: () => [],
    columnas: [
      { clave: 'titulo', titulo: 'Título', formato: 'texto' },
      { clave: 'tema', titulo: 'Tema', formato: 'texto' },
      { clave: 'autor_nombre', titulo: 'Nombre autor', formato: 'texto' },
      { clave: 'autor_apellidos', titulo: 'Apellidos autor', formato: 'texto' },
      { clave: 'ano_publicacion', titulo: 'Año', formato: 'texto' },
      { clave: 'editorial', titulo: 'Editorial', formato: 'texto' },
      { clave: 'paginas', titulo: 'Páginas', formato: 'texto' },
      { clave: 'nivel', titulo: 'Nivel', formato: 'texto' },
      { clave: 'idioma', titulo: 'Idioma', formato: 'texto' },
      { clave: 'precio', titulo: 'Precio compra', formato: 'moneda' },
      { clave: 'fecha_compra', titulo: 'Fecha compra', formato: 'texto' },
      { clave: 'tipo_portada', titulo: 'Tipo portada', formato: 'texto' },
      { clave: 'prestamo', titulo: 'Préstamo', formato: 'texto' },
      { clave: 'a_devolver', titulo: 'A devolver', formato: 'texto' },
      { clave: 'devolucion', titulo: 'Devolución', formato: 'texto' },
      { clave: 'quien_presta', titulo: 'Quién presta', formato: 'texto' },
      { clave: 'a_quien', titulo: 'A quién', formato: 'texto' },
      { clave: 'estado_entrega', titulo: 'Estado entrega', formato: 'texto' },
      { clave: 'estado_devolucion', titulo: 'Estado devolución', formato: 'texto' },
      { clave: 'notas', titulo: 'Notas', formato: 'texto' },
    ],
    ordenFilas: 'fecha_prestamo',
    niveles: [],
    sumar: [],
    unidad: 'préstamos',
  },
};
