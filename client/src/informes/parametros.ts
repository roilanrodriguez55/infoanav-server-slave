import type { OpcionCatalogo } from '@/services/api/informesApi';

// Un informe declara en `parametros` las claves que necesita; aqui se define como se pide cada una.
// - fecha: selector de fecha (YYYY-MM-DD).  - texto: texto libre.
// - senal: señal por codigo LSM.  - catalogo: opciones de api.<tabla> (id y nombre).  - fijo: opciones fijas.
export type ParametroDef =
  | { etiqueta: string; tipo: 'fecha' | 'texto' | 'senal' }
  | { etiqueta: string; tipo: 'catalogo'; tabla: string; id: string; nombre?: string }
  | { etiqueta: string; tipo: 'fijo'; opciones: OpcionCatalogo[] };

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const anioActual = new Date().getFullYear();

export const PARAMETROS: Record<string, ParametroDef> = {
  lsm: { etiqueta: 'Señal', tipo: 'senal' },
  empresa: { etiqueta: 'Empresa', tipo: 'catalogo', tabla: 'empresas', id: 'id_empresa' },
  desde: { etiqueta: 'Desde', tipo: 'fecha' },
  hasta: { etiqueta: 'Hasta', tipo: 'fecha' },
  fecha: { etiqueta: 'Fecha', tipo: 'fecha' },
  anio: {
    etiqueta: 'Año',
    tipo: 'fijo',
    opciones: Array.from({ length: anioActual - 1995 }, (_, i) => String(anioActual - i)).map((a) => ({ id: a, nombre: a })),
  },
  mes: { etiqueta: 'Mes', tipo: 'fijo', opciones: MESES.map((nombre, i) => ({ id: String(i + 1), nombre })) },
  zona: { etiqueta: 'Zona', tipo: 'catalogo', tabla: 'zonas', id: 'id_zona' },
  estacion: { etiqueta: 'Estación', tipo: 'catalogo', tabla: 'estaciones', id: 'id_estacion' },
  categoria: { etiqueta: 'Categoría', tipo: 'catalogo', tabla: 'categorias', id: 'id_categoria' },
  tipo_senal: { etiqueta: 'Tipo de señal', tipo: 'catalogo', tabla: 'tipos_senal', id: 'id_tipo' },
  modelo: { etiqueta: 'Modelo', tipo: 'catalogo', tabla: 'modelos_senal', id: 'id_modelo' },
  tipo_falla: { etiqueta: 'Tipo de falla', tipo: 'catalogo', tabla: 'tipos_falla', id: 'id_tipo_falla' },
  origen_falla: { etiqueta: 'Origen de falla', tipo: 'catalogo', tabla: 'origenes_falla', id: 'id_origen_falla' },
  tipo_mant: { etiqueta: 'Tipo de mantenimiento', tipo: 'catalogo', tabla: 'tipos_mantenimiento', id: 'id_tipo_mant' },
  buque: { etiqueta: 'Buque', tipo: 'catalogo', tabla: 'buques', id: 'id_buque', nombre: 'buque' },
  tema: { etiqueta: 'Tema', tipo: 'texto' },
  editorial: { etiqueta: 'Editorial', tipo: 'texto' },
  idioma: { etiqueta: 'Idioma', tipo: 'texto' },
  nombre: { etiqueta: 'Nombre o apellido', tipo: 'texto' },
};
