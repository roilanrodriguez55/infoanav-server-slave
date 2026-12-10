import { pool, withTransaction } from '../../db/pool.ts';
import { HttpError } from '../../middleware/errors.ts';
import {
  calcularCuartiles,
  DIAS_VENTANA,
  estaCercaDeHoraMuestra,
  MIN_MUESTRAS,
  minutosDelDiaEnCuba,
} from './cuartiles.ts';
import { fechaLocalCuba } from './detector.ts';
import { marcarUsuario } from './monitoreo.service.ts';

// Latitud y longitud no tienen limites utiles (la posicion se evalua con la distancia a la posicion fija)
const CLAVES_EXCLUIDAS = ['lat', 'long'];

export interface ResultadoCuartiles {
  id_sensor: string;
  nombre: string;
  muestras: number;
  aplicado: boolean;
  motivo: string | null;
  q1: number | null;
  mediana: number | null;
  q3: number | null;
  iqr: number | null;
  limite_inferior: number | null;
  limite_superior: number | null;
  atipicos: number;
}

let calculando = false;

// Recalcula los limites de los sensores con limites_automaticos. Los datos de todas las señales de un sensor se juntan,
// como en el SMSM: los limites viven en el sensor, no en la pareja señal-sensor
export async function recalcularCuartiles(ahora: Date = new Date()): Promise<ResultadoCuartiles[]> {
  if (calculando) throw new HttpError(409, 'Ya hay un calculo de cuartiles en curso');
  calculando = true;
  try {
    const sensores = await pool.query<{ id_sensor: string; nombre: string }>(
      `select s.id_sensor, s.nombre
       from api.sensores s
       left join api.unidades_medida u on u.id_unidad_medida = s.id_unidad_medida
       where s.deleted_at is null and s.limites_automaticos
         and coalesce(u.nombre, '') <> 'Booleano' and s.clave_medicion <> all($1::text[])
       order by s.nombre`,
      [CLAVES_EXCLUIDAS],
    );

    const desde = new Date(ahora.getTime() - DIAS_VENTANA * 24 * 3_600_000);
    const resultados: ResultadoCuartiles[] = [];

    for (const sensor of sensores.rows) {
      const mediciones = await pool.query<{ valor: string | null; fecha_medicion: Date }>(
        `select valor, fecha_medicion from api.mediciones
         where id_sensor = $1 and fecha_medicion >= $2 and fecha_medicion <= $3 and valor is not null`,
        [sensor.id_sensor, desde, ahora],
      );
      const datos = mediciones.rows
        .filter((fila) => estaCercaDeHoraMuestra(minutosDelDiaEnCuba(fila.fecha_medicion)))
        .map((fila) => Number(fila.valor))
        .filter((valor) => Number.isFinite(valor));

      const base = {
        id_sensor: sensor.id_sensor,
        nombre: sensor.nombre,
        muestras: datos.length,
        q1: null,
        mediana: null,
        q3: null,
        iqr: null,
        limite_inferior: null,
        limite_superior: null,
        atipicos: 0,
      };
      let resultado: ResultadoCuartiles;

      if (datos.length < MIN_MUESTRAS) {
        resultado = { ...base, aplicado: false, motivo: `Muestras insuficientes (${datos.length} de ${MIN_MUESTRAS})` };
      } else {
        const c = calcularCuartiles(datos);
        const estadistica = {
          ...base,
          q1: c.q1,
          mediana: c.mediana,
          q3: c.q3,
          iqr: c.iqr,
          limite_inferior: c.limiteInferior,
          limite_superior: c.limiteSuperior,
          atipicos: c.atipicos,
        };
        resultado =
          c.iqr === 0
            ? { ...estadistica, aplicado: false, motivo: 'IQR igual a 0: los limites quedarian iguales a la mediana' }
            : { ...estadistica, aplicado: true, motivo: null };
      }

      await withTransaction(async (client) => {
        await marcarUsuario(client);
        if (resultado.aplicado) {
          await client.query(`update api.sensores set limite_inferior = $2, limite_superior = $3 where id_sensor = $1`, [
            resultado.id_sensor,
            resultado.limite_inferior,
            resultado.limite_superior,
          ]);
        }
        await client.query(
          `insert into api.sensores_cuartiles
             (id_sensor, calculado_en, muestras, q1, mediana, q3, iqr, limite_inferior, limite_superior, atipicos, aplicado, motivo)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            resultado.id_sensor,
            ahora,
            resultado.muestras,
            resultado.q1,
            resultado.mediana,
            resultado.q3,
            resultado.iqr,
            resultado.limite_inferior,
            resultado.limite_superior,
            resultado.atipicos,
            resultado.aplicado,
            resultado.motivo,
          ],
        );
      });
      resultados.push(resultado);
    }
    return resultados;
  } finally {
    calculando = false;
  }
}

// Una vez por dia de Cuba. Se llama a menudo: tambien recupera el calculo si el servidor estaba apagado a medianoche
export async function recalcularSiToca(ahora: Date = new Date()): Promise<boolean> {
  const previo = await pool.query<{ ultima: Date | null }>(`select max(calculado_en) as ultima from api.sensores_cuartiles`);
  const ultima = previo.rows[0]?.ultima ?? null;
  if (ultima !== null && fechaLocalCuba(ultima).slice(0, 10) >= fechaLocalCuba(ahora).slice(0, 10)) return false;
  await recalcularCuartiles(ahora);
  return true;
}
