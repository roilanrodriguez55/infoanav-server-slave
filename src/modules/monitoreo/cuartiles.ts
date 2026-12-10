// Limites de sensores por cuartiles e indice intercuartilico (IQR). Funciones puras.
// Metodo del SMSM: limite inferior = Q1 - 1.5 x IQR y superior = Q3 + 1.5 x IQR, con percentiles interpolados.

export interface Cuartiles {
  q1: number;
  mediana: number;
  q3: number;
  iqr: number;
  limiteInferior: number;
  limiteSuperior: number;
  atipicos: number;
}

// Horas del dia (Cuba) en las que se toman las muestras y margen en minutos, como en el SMSM
export const HORAS_MUESTRA = [0, 8, 16] as const;
export const MARGEN_MINUTOS = 30;
export const DIAS_VENTANA = 10;
// Con menos muestras el IQR no representa al sensor: un solo dato fijaria los limites sobre el mismo dato
export const MIN_MUESTRAS = 10;

const MINUTOS_DIA = 24 * 60;

function percentil(ordenados: readonly number[], p: number): number {
  const indice = (p / 100) * (ordenados.length - 1);
  const abajo = Math.floor(indice);
  const arriba = Math.ceil(indice);
  const peso = indice - abajo;
  return (ordenados[abajo] as number) * (1 - peso) + (ordenados[arriba] as number) * peso;
}

// Requiere al menos un dato; el llamador valida MIN_MUESTRAS
export function calcularCuartiles(datos: readonly number[]): Cuartiles {
  const ordenados = [...datos].sort((a, b) => a - b);
  const q1 = percentil(ordenados, 25);
  const q3 = percentil(ordenados, 75);
  const iqr = q3 - q1;
  const limiteInferior = q1 - 1.5 * iqr;
  const limiteSuperior = q3 + 1.5 * iqr;
  return {
    q1,
    mediana: percentil(ordenados, 50),
    q3,
    iqr,
    limiteInferior,
    limiteSuperior,
    atipicos: ordenados.filter((valor) => valor < limiteInferior || valor > limiteSuperior).length,
  };
}

// minutosDelDia: minutos desde las 00:00 hora de Cuba. La distancia es circular: 23:45 esta a 15 min de las 00:00
export function estaCercaDeHoraMuestra(minutosDelDia: number): boolean {
  return HORAS_MUESTRA.some((hora) => {
    const directa = Math.abs(minutosDelDia - hora * 60);
    return Math.min(directa, MINUTOS_DIA - directa) <= MARGEN_MINUTOS;
  });
}

export function minutosDelDiaEnCuba(fecha: Date): number {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Havana',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(fecha);
  const valor = (tipo: string): number => Number(partes.find((parte) => parte.type === tipo)?.value ?? 0);
  return valor('hour') * 60 + valor('minute');
}
