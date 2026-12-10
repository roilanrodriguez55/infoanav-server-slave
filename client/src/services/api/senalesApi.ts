import api from '@/services/config/axiosConfig';
import type { AxiosError } from 'axios';
import { aTextoLocal } from '@/lib/planMantenimiento';

export interface CatalogoItem {
  id: string;
  nombre: string;
}

export interface TipoEquipamiento {
  id_tipo_equipamiento: string;
  nombre: string;
}

export interface CatalogosResponse {
  tipos: CatalogoItem[];
  categorias: CatalogoItem[];
  modelos: CatalogoItem[];
  empresas: CatalogoItem[];
  estaciones: CatalogoItem[];
  usuariosNavegacion: CatalogoItem[];
  zonas: CatalogoItem[];
  estados: CatalogoItem[];
  materiales: CatalogoItem[];
  energias: CatalogoItem[];
  colores: CatalogoItem[];
  formas: CatalogoItem[];
  mares: CatalogoItem[];
  coloresLuz: CatalogoItem[];
  marcasTope: CatalogoItem[];
  complejidades: CatalogoItem[];
  caracteristicas: CatalogoItem[];
  tiposEquipamiento: TipoEquipamiento[];
}

// Fila de la tabla de catalogo tal como la devuelve PostgREST (campos id_* y nombre)
export type FilaCatalogo = Record<string, string>;

// Fila de api.senales en PostgREST. Los campos nulables siguen el schema de Prisma.
export interface SenalFila {
  id_senal: string;
  codigo_lsm: string;
  id_tipo: string | null;
  id_categoria: string | null;
  nombre: string | null;
  id_modelo: string | null;
  id_estacion: string | null;
  luminica: boolean | null;
  secreta: boolean | null;
  es_virtual: boolean;
  fecha_instalacion: string | null;
  id_usuario_navegacion: string | null;
  monitoreo: string | null;
  id_zona: string | null;
  reflector_radar: boolean | null;
  repeticion: boolean | null;
  id_estado: string | null;
  id_material: string | null;
  control_distancia: boolean | null;
  id_energia: string | null;
  id_marca_tope: string | null;
  id_complejidad: string | null;
  observaciones: string | null;
  id_color: string | null;
  id_forma: string | null;
  altura: number | null;
  elevacion: number | null;
  profundidad: number | null;
  alcancegeografico: number | null;
  latitud: number | null;
  longitud: number | null;
  id_mar: string | null;
  ubicacion: string | null;
  alcanceluminico: number | null;
  intensidadluminica: number | null;
  id_colorluz: string | null;
  id_caracteristica: string | null;
  periodo: number | null;
  oscuridad: number | null;
  tiempoluz: number | null;
  potenciabombillo: number | null;
  voltagebombillo: number | null;
  consumodestellador: number | null;
  id_equipamiento: string | null;
  sistema_fondeo: string | null;
  fecha_retirada: string | null;
}

export interface SenalResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  codigoDuplicado?: boolean;
}

// PostgREST devuelve 23505 (unique_violation) en el cuerpo cuando el codigo_lsm ya existe
const esCodigoDuplicado = (error: AxiosError<{ code?: string }>): boolean =>
  error.response?.data?.code === '23505';

export const senalesService = {
  getCatalogos: async (): Promise<CatalogosResponse> => {
    try {
      const [
        tipos,
        categorias,
        modelos,
        empresas,
        estaciones,
        usuariosNavegacion,
        zonas,
        estados,
        materiales,
        energias,
        colores,
        formas,
        mares,
        coloresLuz,
        marcasTope,
        complejidades,
        caracteristicas,
        tiposEquipamiento,
      ] = await Promise.all([
        api.get<FilaCatalogo[]>('/tipos_senal?select=id_tipo,nombre'),
        api.get<FilaCatalogo[]>('/categorias?select=id_categoria,nombre'),
        api.get<FilaCatalogo[]>('/modelos_senal?select=id_modelo,nombre'),
        api.get<FilaCatalogo[]>('/empresas?select=id_empresa,nombre'),
        api.get<FilaCatalogo[]>('/estaciones?select=id_estacion,nombre'),
        api.get<FilaCatalogo[]>('/usuarios_navegacion?select=id_usuario_navegacion,nombre'),
        api.get<FilaCatalogo[]>('/zonas?select=id_zona,nombre'),
        api.get<FilaCatalogo[]>('/estados?select=id_estado,nombre'),
        api.get<FilaCatalogo[]>('/materiales?select=id_material,nombre'),
        api.get<FilaCatalogo[]>('/energias?select=id_energia,nombre'),
        api.get<FilaCatalogo[]>('/colores?select=id_color,nombre'),
        api.get<FilaCatalogo[]>('/formas?select=id_forma,nombre'),
        api.get<FilaCatalogo[]>('/mares?select=id_mar,nombre'),
        api.get<FilaCatalogo[]>('/colores_luz?select=id_colorluz,nombre'),
        api.get<FilaCatalogo[]>('/marcas_tope?select=id_marca_tope,nombre'),
        api.get<FilaCatalogo[]>('/complejidades?select=id_complejidad,nombre'),
        api.get<FilaCatalogo[]>('/caracteristicas?select=id_caracteristica,nombre'),
        api.get<FilaCatalogo[]>('/tipos_equipamiento?select=id_tipo_equipamiento,nombre'),
      ]);

      return {
        tipos: tipos.data.map((t) => ({ id: t.id_tipo, nombre: t.nombre })),
        categorias: categorias.data.map((c) => ({ id: c.id_categoria, nombre: c.nombre })),
        modelos: modelos.data.map((m) => ({ id: m.id_modelo, nombre: m.nombre })),
        empresas: empresas.data.map((e) => ({ id: e.id_empresa, nombre: e.nombre })),
        estaciones: estaciones.data.map((e) => ({ id: e.id_estacion, nombre: e.nombre })),
        usuariosNavegacion: usuariosNavegacion.data.map((u) => ({ id: u.id_usuario_navegacion, nombre: u.nombre })),
        zonas: zonas.data.map((z) => ({ id: z.id_zona, nombre: z.nombre })),
        estados: estados.data.map((e) => ({ id: e.id_estado, nombre: e.nombre })),
        materiales: materiales.data.map((m) => ({ id: m.id_material, nombre: m.nombre })),
        energias: energias.data.map((e) => ({ id: e.id_energia, nombre: e.nombre })),
        colores: colores.data.map((c) => ({ id: c.id_color, nombre: c.nombre })),
        formas: formas.data.map((f) => ({ id: f.id_forma, nombre: f.nombre })),
        mares: mares.data.map((m) => ({ id: m.id_mar, nombre: m.nombre })),
        coloresLuz: coloresLuz.data.map((c) => ({ id: c.id_colorluz, nombre: c.nombre })),
        marcasTope: marcasTope.data.map((m) => ({ id: m.id_marca_tope, nombre: m.nombre })),
        complejidades: complejidades.data.map((c) => ({ id: c.id_complejidad, nombre: c.nombre })),
        caracteristicas: caracteristicas.data.map((c) => ({ id: c.id_caracteristica, nombre: c.nombre })),
        tiposEquipamiento: tiposEquipamiento.data.map((t) => ({ id_tipo_equipamiento: t.id_tipo_equipamiento, nombre: t.nombre })),
      };
    } catch (error) {
      console.error('Error cargando catalogos:', error);
      throw error;
    }
  },

  getSenales: async (): Promise<SenalResponse> => {
    try {
      const response = await api.get('/senales?deleted_at=is.null&select=*');
      return { success: true, message: 'Senales obtenidas', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      console.error('Error obteniendo senales:', axiosError);
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  getSenalById: async (id: string): Promise<SenalResponse<SenalFila[]>> => {
    try {
      const response = await api.get<SenalFila[]>(`/senales?id_senal=eq.${id}&deleted_at=is.null&select=*`);
      return { success: true, message: 'Senal obtenida', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      console.error('Error obteniendo senal:', axiosError);
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  createSenal: async (data: unknown): Promise<SenalResponse> => {
    try {
      const dataToSend = {
        ...(data as object),
        created_at: new Date().toISOString(),
      };
      const response = await api.post('/senales', dataToSend, {
        headers: { 'Prefer': 'return=representation' },
      });
      return { success: true, message: 'Senal creada', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string; hint?: string; code?: string }>;
      console.error('Error creando senal:', axiosError.response?.data);
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null, codigoDuplicado: esCodigoDuplicado(axiosError) };
    }
  },

  updateSenal: async (id: string, data: unknown): Promise<SenalResponse> => {
    try {
      const dataToSend = {
        ...(data as object),
        updated_at: new Date().toISOString(),
      };
      const response = await api.patch(
        `/senales?id_senal=eq.${id}`,
        dataToSend,
        { headers: { 'Prefer': 'return=representation' } }
      );
      return { success: true, message: 'Senal actualizada', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string; code?: string }>;
      console.error('Error actualizando senal:', axiosError);
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null, codigoDuplicado: esCodigoDuplicado(axiosError) };
    }
  },

  deleteSenal: async (id: string): Promise<SenalResponse> => {
    try {
      await api.patch(
        `/senales?id_senal=eq.${id}`,
        { deleted_at: new Date().toISOString() },
        { headers: { 'Prefer': 'return=representation' } }
      );
      return { success: true, message: 'Senal eliminada', data: null };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      console.error('Error eliminando senal:', axiosError);
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  // Sin fecha se usa el momento actual; la causa vacia se guarda como null.
  darBaja: async (id: string, datos: { fecha?: string; causa?: string }): Promise<SenalResponse> => {
    try {
      const response = await api.patch(
        `/senales?id_senal=eq.${id}`,
        {
          fecha_retirada: datos.fecha ?? aTextoLocal(new Date()),
          causa_retirada: datos.causa ?? null,
          updated_at: new Date().toISOString(),
        },
        { headers: { 'Prefer': 'return=representation' } }
      );
      return { success: true, message: 'Senal dada de baja', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      console.error('Error dando de baja senal:', axiosError);
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  reactivar: async (id: string): Promise<SenalResponse> => {
    try {
      const response = await api.patch(
        `/senales?id_senal=eq.${id}`,
        {
          fecha_retirada: null,
          causa_retirada: null,
          updated_at: new Date().toISOString(),
        },
        { headers: { 'Prefer': 'return=representation' } }
      );
      return { success: true, message: 'Senal reactivada', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      console.error('Error reactivando senal:', axiosError);
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  getEquipamientos: async (senalId: string): Promise<SenalResponse> => {
    try {
      const response = await api.get(`/equipamientos_senal?id_senal=eq.${senalId}&deleted_at=is.null&select=*`);
      return { success: true, message: 'Equipamientos obtenidos', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  addEquipamiento: async (senalId: string, equipamiento: unknown): Promise<SenalResponse> => {
    try {
      const response = await api.post('/equipamientos_senal', {
        ...(equipamiento as object),
        id_senal: senalId,
        created_at: new Date().toISOString(),
      }, {
        headers: { 'Prefer': 'return=representation' },
      });
      return { success: true, message: 'Equipamiento agregado', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  updateEquipamiento: async (equipamientoId: string, data: unknown): Promise<SenalResponse> => {
    try {
      const response = await api.patch(
        `/equipamientos_senal?id_equipamiento=eq.${equipamientoId}`,
        { ...(data as object), updated_at: new Date().toISOString() },
        { headers: { 'Prefer': 'return=representation' } }
      );
      return { success: true, message: 'Equipamiento actualizado', data: response.data };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },

  removeEquipamiento: async (equipamientoId: string): Promise<SenalResponse> => {
    try {
      await api.patch(
        `/equipamientos_senal?id_equipamiento=eq.${equipamientoId}`,
        { deleted_at: new Date().toISOString() },
        { headers: { 'Prefer': 'return=representation' } }
      );
      return { success: true, message: 'Equipamiento eliminado', data: null };
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>;
      return { success: false, message: axiosError.response?.data?.message ?? axiosError.message, data: null };
    }
  },
};