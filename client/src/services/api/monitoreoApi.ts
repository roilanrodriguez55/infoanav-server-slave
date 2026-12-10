import api, { authHttp } from '@/services/config/axiosConfig';
import type { AxiosError } from 'axios';
import type { CatalogoItem } from './senalesApi';
import type { Severidad } from './fallasApi';

export const SENSORES_PATH = '/sensores';
export const SENAL_SENSOR_PATH = '/senal_sensor';
export const SENSORES_SELECT = '*,categoria:categorias_sensor(nombre),unidad:unidades_medida(nombre)';

export interface SensorCampos {
  nombre: string | null;
  clave_medicion: string | null;
  id_categoria_sensor: string | null;
  id_unidad_medida: string | null;
  limite_inferior: number | null;
  limite_superior: number | null;
  limites_automaticos: boolean;
}

export interface SensorRegistro extends SensorCampos {
  id_sensor: string;
  es_predeterminado: boolean;
  categoria: { nombre: string } | null;
  unidad: { nombre: string } | null;
}

// Valores del formulario: todo texto; la conversion a null ocurre en sensorACampos.
export interface SensorTexto {
  nombre: string;
  clave_medicion: string;
  id_categoria_sensor: string;
  id_unidad_medida: string;
  limite_inferior: string;
  limite_superior: string;
}

export interface SensorCuartiles {
  id_sensor_cuartil: string;
  id_sensor: string;
  calculado_en: string;
  muestras: number;
  q1: number | null;
  mediana: number | null;
  q3: number | null;
  iqr: number | null;
  limite_inferior: number | null;
  limite_superior: number | null;
  atipicos: number;
  aplicado: boolean;
  motivo: string | null;
}

export interface RecalculoCuartiles {
  calculados: number;
  sensores: { id_sensor: string; nombre: string; aplicado: boolean; motivo: string | null }[];
}

export interface VinculoSenalSensor {
  id_senal_sensor: string;
  id_senal: string;
  id_sensor: string;
  senal: { codigo_lsm: string; nombre: string | null } | null;
  sensor: { nombre: string; clave_medicion: string | null } | null;
}

export interface MedicionSensor {
  valor: string;
  fecha_medicion: string;
}

export interface FallaMonitoreo {
  id_falla: string;
  id_senal: string;
  fecha_falla: string | null;
  causa_de_falla: string | null;
  severidad: Severidad | null;
  senales: { codigo_lsm: string; nombre: string | null } | null;
  sensor: { nombre: string } | null;
}

export interface MonitoreoResponse {
  success: boolean;
  message: string;
}

const textoONulo = (valor: string): string | null => (valor.trim() === '' ? null : valor.trim());
const numeroONulo = (valor: string): number | null => (valor.trim() === '' ? null : Number(valor));

export const SENSOR_VACIO: SensorTexto = {
  nombre: '',
  clave_medicion: '',
  id_categoria_sensor: '',
  id_unidad_medida: '',
  limite_inferior: '',
  limite_superior: '',
};

export const sensorATexto = (sensor: SensorRegistro): SensorTexto => ({
  nombre: sensor.nombre ?? '',
  clave_medicion: sensor.clave_medicion ?? '',
  id_categoria_sensor: sensor.id_categoria_sensor ?? '',
  id_unidad_medida: sensor.id_unidad_medida ?? '',
  limite_inferior: sensor.limite_inferior === null ? '' : String(sensor.limite_inferior),
  limite_superior: sensor.limite_superior === null ? '' : String(sensor.limite_superior),
});

export const sensorACampos = (texto: SensorTexto, limitesAutomaticos: boolean): SensorCampos => ({
  nombre: textoONulo(texto.nombre),
  clave_medicion: textoONulo(texto.clave_medicion),
  id_categoria_sensor: textoONulo(texto.id_categoria_sensor),
  id_unidad_medida: textoONulo(texto.id_unidad_medida),
  limite_inferior: numeroONulo(texto.limite_inferior),
  limite_superior: numeroONulo(texto.limite_superior),
  limites_automaticos: limitesAutomaticos,
});

const mensajeError = (error: unknown): string => {
  const axiosError = error as AxiosError<{ message?: string }>;
  return axiosError.response?.data?.message ?? axiosError.message;
};

const aCatalogo = (filas: Record<string, string>[], campoId: string): CatalogoItem[] =>
  filas.map((fila) => ({ id: fila[campoId], nombre: fila.nombre }));

export const monitoreoService = {
  listSensores: async (): Promise<SensorRegistro[]> => {
    const response = await api.get<SensorRegistro[]>(
      `${SENSORES_PATH}?deleted_at=is.null&select=${SENSORES_SELECT}&order=nombre.asc`
    );
    return response.data;
  },

  // Una consulta para toda la lista; el primer registro de cada sensor es el ultimo calculo.
  ultimosCuartiles: async (idsSensor: string[]): Promise<Record<string, SensorCuartiles>> => {
    if (idsSensor.length === 0) return {};
    const response = await api.get<SensorCuartiles[]>(
      `/sensores_cuartiles?id_sensor=in.(${idsSensor.join(',')})&order=calculado_en.desc&select=*`
    );
    return response.data.reduce<Record<string, SensorCuartiles>>((mapa, fila) => {
      mapa[fila.id_sensor] ??= fila;
      return mapa;
    }, {});
  },

  eliminarSensor: async (id: string): Promise<MonitoreoResponse> => {
    try {
      await api.delete(`${SENSORES_PATH}?id_sensor=eq.${id}`);
      return { success: true, message: 'Sensor eliminado' };
    } catch (error: unknown) {
      return { success: false, message: mensajeError(error) };
    }
  },

  recalcularCuartiles: async (): Promise<{ success: true; data: RecalculoCuartiles } | { success: false; message: string }> => {
    try {
      const response = await authHttp.post<RecalculoCuartiles>('/monitoreo/cuartiles/recalcular');
      return { success: true, data: response.data };
    } catch (error: unknown) {
      return { success: false, message: mensajeError(error) };
    }
  },

  getSensor: async (id: string): Promise<SensorRegistro | null> => {
    const response = await api.get<SensorRegistro[]>(
      `${SENSORES_PATH}?id_sensor=eq.${id}&deleted_at=is.null&select=${SENSORES_SELECT}`
    );
    return response.data[0] ?? null;
  },

  listCategoriasSensor: async (): Promise<CatalogoItem[]> => {
    const response = await api.get<Record<string, string>[]>(
      '/categorias_sensor?deleted_at=is.null&select=id_categoria_sensor,nombre&order=nombre.asc'
    );
    return aCatalogo(response.data, 'id_categoria_sensor');
  },

  listUnidadesMedida: async (): Promise<CatalogoItem[]> => {
    const response = await api.get<Record<string, string>[]>(
      '/unidades_medida?deleted_at=is.null&select=id_unidad_medida,nombre&order=nombre.asc'
    );
    return aCatalogo(response.data, 'id_unidad_medida');
  },

  createSensor: async (campos: SensorCampos): Promise<MonitoreoResponse> => {
    try {
      await api.post(SENSORES_PATH, { ...campos, created_at: new Date().toISOString() }, {
        headers: { Prefer: 'return=representation' },
      });
      return { success: true, message: 'Sensor creado' };
    } catch (error: unknown) {
      return { success: false, message: mensajeError(error) };
    }
  },

  updateSensor: async (id: string, campos: SensorCampos): Promise<MonitoreoResponse> => {
    try {
      await api.patch(
        `${SENSORES_PATH}?id_sensor=eq.${id}`,
        { ...campos, updated_at: new Date().toISOString() },
        { headers: { Prefer: 'return=representation' } }
      );
      return { success: true, message: 'Sensor actualizado' };
    } catch (error: unknown) {
      return { success: false, message: mensajeError(error) };
    }
  },

  listVinculos: async (): Promise<VinculoSenalSensor[]> => {
    const response = await api.get<VinculoSenalSensor[]>(
      `${SENAL_SENSOR_PATH}?deleted_at=is.null&select=id_senal_sensor,id_senal,id_sensor,senal:senales(codigo_lsm,nombre),sensor:sensores(nombre,clave_medicion)&order=id_senal.asc`
    );
    return response.data;
  },

  vincularSensor: async (idSenal: string, idSensor: string): Promise<MonitoreoResponse> => {
    try {
      await api.post(SENAL_SENSOR_PATH, {
        id_senal: idSenal,
        id_sensor: idSensor,
        created_at: new Date().toISOString(),
      }, {
        headers: { Prefer: 'return=representation' },
      });
      return { success: true, message: 'Sensor vinculado' };
    } catch (error: unknown) {
      return { success: false, message: mensajeError(error) };
    }
  },

  desvincularSensor: async (idSenalSensor: string): Promise<MonitoreoResponse> => {
    try {
      await api.patch(
        `${SENAL_SENSOR_PATH}?id_senal_sensor=eq.${idSenalSensor}`,
        { deleted_at: new Date().toISOString() },
        { headers: { Prefer: 'return=representation' } }
      );
      return { success: true, message: 'Sensor desvinculado' };
    } catch (error: unknown) {
      return { success: false, message: mensajeError(error) };
    }
  },

  // Una sola fila por sensor: el orden descendente con limit=1 usa el indice de fecha.
  getUltimaMedicion: async (idSenal: string, idSensor: string): Promise<MedicionSensor | null> => {
    const response = await api.get<MedicionSensor[]>(
      `/mediciones?id_senal=eq.${idSenal}&id_sensor=eq.${idSensor}&select=valor,fecha_medicion&order=fecha_medicion.desc&limit=1`
    );
    return response.data[0] ?? null;
  },

  listFallasAutomaticasAbiertas: async (): Promise<FallaMonitoreo[]> => {
    const response = await api.get<FallaMonitoreo[]>(
      '/fallas?reporto=eq.Monitoreo&fecha_restablecer=is.null&deleted_at=is.null&select=id_falla,id_senal,fecha_falla,causa_de_falla,severidad,senales(codigo_lsm,nombre),sensor:sensores(nombre)&order=fecha_falla.desc'
    );
    return response.data;
  },
};
