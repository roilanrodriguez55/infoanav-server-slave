import type pg from 'pg';

import { env } from '../../config/env.ts';
import { pool, withTransaction } from '../../db/pool.ts';
import { HttpError } from '../../middleware/errors.ts';
import {
  detectar,
  fechaLocalCuba,
  severidadSinReporte,
  TIPO_SIN_REPORTE,
  TIPOS_AUTOMATICOS,
  type SensorConfig,
  type Veredicto,
} from './detector.ts';

const ORIGEN_MONITOREO = 'Monitoreo';
// Mismo valor que usa el indice unico parcial de api.fallas para impedir duplicados abiertos
const REPORTO_MONITOREO = 'Monitoreo';

export interface EntradaMedicion {
  codigo_lsm: string;
  timestamp: number;
  // clave_medicion -> valor crudo. La posicion dinamica llega en las claves lat y long, como en el SMSM
  valores: Record<string, string | null>;
}

export interface ResumenFallas {
  abiertas: number;
  actualizadas: number;
  cerradas: number;
}

export interface ResultadoMedicion {
  id_senal: string;
  fecha: string;
  mediciones_guardadas: number;
  claves_desconocidas: string[];
  deteccion: 'aplicada' | 'omitida_medicion_antigua' | 'omitida_catalogos_incompletos';
  fallas: ResumenFallas;
}

// El trigger de auditoria lee el usuario de este ajuste, igual que cuando escribe PostgREST
export async function marcarUsuario(client: pg.PoolClient): Promise<void> {
  await client.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ usuario: 'monitoreo' })]);
}

interface Catalogo {
  tipos: Map<string, string>;
  origen: string;
}

async function cargarCatalogo(client: pg.PoolClient): Promise<Catalogo> {
  const tipos = await client.query<{ id_tipo_falla: string; nombre: string }>(
    `select id_tipo_falla, nombre from api.tipos_falla where nombre = any($1::text[]) and deleted_at is null`,
    [[...TIPOS_AUTOMATICOS]],
  );
  const origen = await client.query<{ id_origen_falla: string }>(
    `select id_origen_falla from api.origenes_falla where nombre = $1 and deleted_at is null limit 1`,
    [ORIGEN_MONITOREO],
  );
  const mapa = new Map(tipos.rows.map((fila) => [fila.nombre, fila.id_tipo_falla]));
  const faltan = TIPOS_AUTOMATICOS.filter((nombre) => !mapa.has(nombre));
  const idOrigen = origen.rows[0]?.id_origen_falla;
  if (faltan.length > 0 || idOrigen === undefined) {
    throw new HttpError(500, `Faltan catalogos de monitoreo (${[...faltan, ...(idOrigen ? [] : ['origen'])].join(', ')}). Aplica las migraciones`);
  }
  return { tipos: mapa, origen: idOrigen };
}

// Abre, actualiza o cierra la falla automatica de cada veredicto. Debe correr con la fila de la señal bloqueada
async function aplicarVeredictos(
  client: pg.PoolClient,
  idSenal: string,
  veredictos: readonly Veredicto[],
  fecha: Date,
): Promise<ResumenFallas> {
  const resumen: ResumenFallas = { abiertas: 0, actualizadas: 0, cerradas: 0 };
  if (veredictos.length === 0) return resumen;
  const catalogo = await cargarCatalogo(client);
  const local = fechaLocalCuba(fecha);

  for (const veredicto of veredictos) {
    const idTipo = catalogo.tipos.get(veredicto.tipo) as string;
    const abierta = await client.query<{ id_falla: string; severidad: string | null }>(
      `select id_falla, severidad from api.fallas
       where id_senal = $1 and id_tipo_falla = $2 and id_sensor is not distinct from $3::uuid
         and fecha_restablecer is null and deleted_at is null and reporto = $4`,
      [idSenal, idTipo, veredicto.id_sensor, REPORTO_MONITOREO],
    );
    const existente = abierta.rows[0];

    if (veredicto.severidad !== null && existente === undefined) {
      await client.query(
        `insert into api.fallas
           (id_senal, id_tipo_falla, id_origen_falla, id_sensor, severidad, fecha_falla, causa_de_falla, reporto)
         values ($1, $2, $3, $4, $5, $6::timestamp, $7, $8)`,
        [idSenal, idTipo, catalogo.origen, veredicto.id_sensor, veredicto.severidad, local, veredicto.descripcion, REPORTO_MONITOREO],
      );
      resumen.abiertas += 1;
    } else if (veredicto.severidad !== null && existente !== undefined) {
      if (existente.severidad !== veredicto.severidad) {
        await client.query(`update api.fallas set severidad = $2, causa_de_falla = $3 where id_falla = $1`, [
          existente.id_falla,
          veredicto.severidad,
          veredicto.descripcion,
        ]);
        resumen.actualizadas += 1;
      }
    } else if (veredicto.severidad === null && existente !== undefined) {
      // Nunca antes de la fecha de la falla: una medicion atrasada no deja duraciones negativas
      await client.query(
        `update api.fallas
         set fecha_restablecer = greatest(fecha_falla, $2::timestamp),
             duracion_de_falla = greatest(fecha_falla, $2::timestamp) - fecha_falla
         where id_falla = $1`,
        [existente.id_falla, local],
      );
      resumen.cerradas += 1;
    }
  }
  return resumen;
}

async function sensoresDe(client: pg.PoolClient, idSenal: string): Promise<(SensorConfig & { id_sensor: string })[]> {
  const resultado = await client.query<SensorConfig>(
    `select s.id_sensor, s.nombre, s.clave_medicion, coalesce(u.nombre, '') as unidad, s.limite_inferior, s.limite_superior
     from api.senal_sensor ss
     join api.sensores s on s.id_sensor = ss.id_sensor and s.deleted_at is null
     left join api.unidades_medida u on u.id_unidad_medida = s.id_unidad_medida
     where ss.id_senal = $1 and ss.deleted_at is null
     order by s.nombre`,
    [idSenal],
  );
  return resultado.rows;
}

function numeroOnull(crudo: string | null | undefined): number | null {
  if (crudo === null || crudo === undefined || crudo.trim() === '') return null;
  const numero = Number(crudo);
  return Number.isFinite(numero) ? numero : null;
}

export async function registrarMedicion(entrada: EntradaMedicion): Promise<ResultadoMedicion> {
  const fecha = new Date(entrada.timestamp * 1000);

  return withTransaction(async (client) => {
    await marcarUsuario(client);

    // El bloqueo serializa las ingestas de una misma señal: abrir y cerrar fallas no se pisa
    const senales = await client.query<{ id_senal: string; latitud: number | null; longitud: number | null }>(
      `select id_senal, latitud, longitud from api.senales
       where codigo_lsm = $1 and deleted_at is null and fecha_retirada is null
       for update`,
      [entrada.codigo_lsm],
    );
    if (senales.rows.length === 0) throw new HttpError(404, 'Señal no encontrada o retirada');
    if (senales.rows.length > 1) throw new HttpError(409, 'El codigo_lsm corresponde a mas de una señal activa');
    const senal = senales.rows[0] as (typeof senales.rows)[number];

    const sensores = await sensoresDe(client, senal.id_senal);
    if (sensores.length === 0) throw new HttpError(422, 'La señal no tiene sensores vinculados');

    const previa = await client.query<{ ultima: Date | null }>(
      `select max(fecha_medicion) as ultima from api.mediciones where id_senal = $1`,
      [senal.id_senal],
    );
    const ultima = previa.rows[0]?.ultima ?? null;
    const esReciente = ultima === null || fecha >= ultima;

    const valores = new Map<string, string | null>();
    let guardadas = 0;
    for (const sensor of sensores) {
      const crudo = entrada.valores[sensor.clave_medicion] ?? null;
      const valor = crudo === null || crudo.trim() === '' ? null : crudo;
      valores.set(sensor.id_sensor, valor);
      if (valor === null) continue;
      // Un reintento con la misma señal, sensor y fecha no duplica la medicion
      const insertada = await client.query(
        `insert into api.mediciones (id_senal, id_sensor, valor, fecha_medicion)
         values ($1, $2, $3, $4) on conflict do nothing`,
        [senal.id_senal, sensor.id_sensor, valor, fecha],
      );
      guardadas += insertada.rowCount ?? 0;
    }

    const claves = new Set(sensores.map((sensor) => sensor.clave_medicion));
    const desconocidas = Object.keys(entrada.valores).filter((clave) => !claves.has(clave));

    let fallas: ResumenFallas = { abiertas: 0, actualizadas: 0, cerradas: 0 };
    let deteccion: ResultadoMedicion['deteccion'] = esReciente ? 'aplicada' : 'omitida_medicion_antigua';
    // Una medicion atrasada se guarda, pero no decide el estado actual de la señal
    if (esReciente) {
      const veredictos = detectar({
        sensores,
        valores,
        fecha,
        fija: { latitud: senal.latitud, longitud: senal.longitud },
        lectura: { latitud: numeroOnull(entrada.valores.lat), longitud: numeroOnull(entrada.valores.long) },
      });
      // Si el sensor reporto algo, ya no esta "sin reporte"
      for (const sensor of sensores) {
        if (valores.get(sensor.id_sensor) !== null) {
          veredictos.push({ tipo: TIPO_SIN_REPORTE, id_sensor: sensor.id_sensor, severidad: null, descripcion: '' });
        }
      }
      try {
        fallas = await aplicarVeredictos(client, senal.id_senal, veredictos, fecha);
      } catch (error) {
        // Un catalogo renombrado no debe perder las mediciones ni hacer reintentar al dispositivo
        if (!(error instanceof HttpError)) throw error;
        console.error(`Deteccion omitida: ${error.message}`);
        deteccion = 'omitida_catalogos_incompletos';
      }
    }

    return {
      id_senal: senal.id_senal,
      fecha: fecha.toISOString(),
      mediciones_guardadas: guardadas,
      claves_desconocidas: desconocidas,
      deteccion,
      fallas,
    };
  });
}

interface CandidatoSinReporte {
  id_senal: string;
  id_sensor: string;
  sensor: string;
  codigo_lsm: string;
}

const SQL_ULTIMA = `coalesce(
  (select max(m.fecha_medicion) from api.mediciones m where m.id_senal = ss.id_senal and m.id_sensor = ss.id_sensor),
  ss.created_at, now())`;

// Una falla automatica cuyo sensor se desvinculo, o cuya señal se retiro o elimino, ya no puede
// cerrarse sola porque no llegaran mas mediciones: se restablece aqui
async function cerrarFallasHuerfanas(ahora: Date): Promise<void> {
  await withTransaction(async (client) => {
    await marcarUsuario(client);
    await client.query(
      `update api.fallas f
       set fecha_restablecer = greatest(f.fecha_falla, $1::timestamp),
           duracion_de_falla = greatest(f.fecha_falla, $1::timestamp) - f.fecha_falla
       where f.reporto = $2 and f.fecha_restablecer is null and f.deleted_at is null
         and (
           not exists (select 1 from api.senales sen
                       where sen.id_senal = f.id_senal and sen.deleted_at is null and sen.fecha_retirada is null)
           or not exists (select 1 from api.senal_sensor ss
                          where ss.id_senal = f.id_senal and ss.deleted_at is null
                            and (f.id_sensor is null or ss.id_sensor = f.id_sensor))
           or (f.id_sensor is not null and not exists (select 1 from api.sensores s
                                                        where s.id_sensor = f.id_sensor and s.deleted_at is null))
         )`,
      [fechaLocalCuba(ahora), REPORTO_MONITOREO],
    );
  });
}

// Revision por reloj: un sensor que dejo de reportar no genera ninguna peticion que lo delate
export async function revisarSinReporte(ahora: Date = new Date()): Promise<number> {
  await cerrarFallasHuerfanas(ahora);
  const candidatos = await pool.query<CandidatoSinReporte & { ultima: Date }>(
    `select ss.id_senal, ss.id_sensor, s.nombre as sensor, sen.codigo_lsm, ${SQL_ULTIMA} as ultima
     from api.senal_sensor ss
     join api.sensores s on s.id_sensor = ss.id_sensor and s.deleted_at is null
     join api.senales sen on sen.id_senal = ss.id_senal and sen.deleted_at is null and sen.fecha_retirada is null
     where ss.deleted_at is null`,
  );

  let tocadas = 0;
  for (const candidato of candidatos.rows) {
    if (severidadSinReporte(candidato.ultima, ahora, env.MONITOREO_RETRASO_MIN, env.MONITOREO_ROTURA_HORAS) === null) continue;
    try {
      tocadas += await withTransaction(async (client) => {
        await marcarUsuario(client);
        // Bloquear y recalcular: si llego una medicion mientras tanto, no se abre una falla vieja
        await client.query(`select 1 from api.senales where id_senal = $1 for update`, [candidato.id_senal]);
        const fresca = await client.query<{ ultima: Date }>(
          `select ${SQL_ULTIMA} as ultima from api.senal_sensor ss
           where ss.id_senal = $1 and ss.id_sensor = $2 and ss.deleted_at is null`,
          [candidato.id_senal, candidato.id_sensor],
        );
        const ultima = fresca.rows[0]?.ultima;
        if (ultima === undefined) return 0;
        const severidad = severidadSinReporte(ultima, ahora, env.MONITOREO_RETRASO_MIN, env.MONITOREO_ROTURA_HORAS);
        if (severidad === null) return 0;
        const horas = Math.floor((ahora.getTime() - ultima.getTime()) / 3_600_000);
        const resumen = await aplicarVeredictos(
          client,
          candidato.id_senal,
          [
            {
              tipo: TIPO_SIN_REPORTE,
              id_sensor: candidato.id_sensor,
              severidad,
              descripcion: `${candidato.sensor} sin mediciones desde hace ${horas} h (ultima: ${ultima.toISOString()})`,
            },
          ],
          // La falla nace cuando se detecta el silencio, no en la ultima medicion
          ahora,
        );
        return resumen.abiertas + resumen.actualizadas;
      });
    } catch (error) {
      console.error(`Error al revisar sin reporte de ${candidato.codigo_lsm}/${candidato.sensor}:`, error);
    }
  }
  return tocadas;
}
