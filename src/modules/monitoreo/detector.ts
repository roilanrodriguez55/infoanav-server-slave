// Detector de fallas automaticas. Funciones puras: sin BD, sin reloj, sin red.
// Cada veredicto cubre una condicion que SI se pudo evaluar con los datos recibidos.
// severidad = null significa "evaluada y sin falla" (el servicio cierra la falla abierta).
// Lo que no se pudo evaluar no genera veredicto, asi nunca se cierra ni se abre una falla a ciegas.

export type Severidad = 'informativa' | 'media' | 'alta';

// Nombres exactos de las filas sembradas en api.tipos_falla
export const TIPO_BAJO_LIMITE = 'Valor bajo el limite';
export const TIPO_SOBRE_LIMITE = 'Valor sobre el limite';
export const TIPO_LUZ = 'Luz incorrecta para el horario';
export const TIPO_POSICION = 'Fuera de posicion';
export const TIPO_SIN_DATO = 'Sensor sin dato';
export const TIPO_PERDIDA_TOTAL = 'Perdida total de datos';
export const TIPO_SIN_REPORTE = 'Sin reporte del sensor';

export const TIPOS_AUTOMATICOS = [
  TIPO_BAJO_LIMITE,
  TIPO_SOBRE_LIMITE,
  TIPO_LUZ,
  TIPO_POSICION,
  TIPO_SIN_DATO,
  TIPO_PERDIDA_TOTAL,
  TIPO_SIN_REPORTE,
] as const;

export interface SensorConfig {
  id_sensor: string;
  nombre: string;
  clave_medicion: string;
  unidad: string;
  limite_inferior: number | null;
  limite_superior: number | null;
}

export interface EntradaDeteccion {
  sensores: readonly SensorConfig[];
  // id_sensor -> valor crudo. Ausente o null = el dispositivo no lo reporto
  valores: ReadonlyMap<string, string | null>;
  fecha: Date;
  // Posicion fija de la señal
  fija: { latitud: number | null; longitud: number | null };
  // Posicion que reporta el dispositivo
  lectura: { latitud: number | null; longitud: number | null };
}

export interface Veredicto {
  tipo: string;
  id_sensor: string | null;
  severidad: Severidad | null;
  descripcion: string;
}

const UNIDAD_BOOLEANA = 'Booleano';
const CLAVE_LUZ = 'light';
const ZONA_HORARIA = 'America/Havana';
// shortcut: umbrales fijos como en SMSM, mover a configuracion si hay que ajustarlos por señal
const DISTANCIA_MEDIA_M = 15;
const DISTANCIA_ALTA_M = 20;
// Horas solo "seguras": en el crepusculo la luz puede estar legitimamente en cualquier estado
const NOCHE_DESDE = 21;
const NOCHE_HASTA = 5;
const DIA_DESDE = 8;
const DIA_HASTA = 17;

export type Lectura = { tipo: 'numero'; valor: number } | { tipo: 'booleano'; valor: boolean } | { tipo: 'invalida' };

// null = el sensor no reporto. Un valor que no se puede interpretar es "invalida", nunca un valor por defecto
export function interpretar(crudo: string | null | undefined, unidad: string): Lectura | null {
  if (crudo === null || crudo === undefined || crudo.trim() === '') return null;
  const texto = crudo.trim().toLowerCase();
  if (unidad === UNIDAD_BOOLEANA) {
    if (texto === 'true' || texto === '1') return { tipo: 'booleano', valor: true };
    if (texto === 'false' || texto === '0') return { tipo: 'booleano', valor: false };
    return { tipo: 'invalida' };
  }
  const numero = Number(texto);
  return Number.isFinite(numero) ? { tipo: 'numero', valor: numero } : { tipo: 'invalida' };
}

export function horaEnCuba(fecha: Date): number {
  const partes = new Intl.DateTimeFormat('en-GB', { timeZone: ZONA_HORARIA, hour: '2-digit', hourCycle: 'h23' });
  return Number(partes.format(fecha));
}

// 'YYYY-MM-DD HH:mm:ss' en hora de Cuba, para las columnas timestamp sin zona de api.fallas.
// Se calcula aqui y no con AT TIME ZONE en SQL para usar la misma fuente de horario que el detector
export function fechaLocalCuba(fecha: Date): string {
  return fecha.toLocaleString('sv-SE', { timeZone: ZONA_HORARIA });
}

// Haversine, en metros
export function distanciaMetros(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const RADIO_TIERRA_M = 6_371_000;
  const rad = (grados: number): number => (grados * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.sqrt(a));
}

function coordenadaValida(lat: number | null, lon: number | null): lat is number {
  return (
    lat !== null && lon !== null && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
  );
}

export function detectar(entrada: EntradaDeteccion): Veredicto[] {
  const veredictos: Veredicto[] = [];
  const sinDato: SensorConfig[] = [];
  const hora = horaEnCuba(entrada.fecha);
  const esNocheSegura = hora >= NOCHE_DESDE || hora < NOCHE_HASTA;
  const esDiaSeguro = hora >= DIA_DESDE && hora < DIA_HASTA;

  for (const sensor of entrada.sensores) {
    const lectura = interpretar(entrada.valores.get(sensor.id_sensor), sensor.unidad);
    if (lectura === null || lectura.tipo === 'invalida') {
      sinDato.push(sensor);
      continue;
    }

    if (lectura.tipo === 'numero') {
      const { limite_inferior: minimo, limite_superior: maximo } = sensor;
      if (minimo !== null) {
        const falla = lectura.valor < minimo;
        veredictos.push({
          tipo: TIPO_BAJO_LIMITE,
          id_sensor: sensor.id_sensor,
          severidad: falla ? 'alta' : null,
          descripcion: `${sensor.nombre}: valor ${lectura.valor} por debajo del limite inferior ${minimo}`,
        });
      }
      if (maximo !== null) {
        const falla = lectura.valor > maximo;
        veredictos.push({
          tipo: TIPO_SOBRE_LIMITE,
          id_sensor: sensor.id_sensor,
          severidad: falla ? 'alta' : null,
          descripcion: `${sensor.nombre}: valor ${lectura.valor} por encima del limite superior ${maximo}`,
        });
      }
    } else if (sensor.clave_medicion === CLAVE_LUZ && (esNocheSegura || esDiaSeguro)) {
      const falla = lectura.valor !== esNocheSegura;
      veredictos.push({
        tipo: TIPO_LUZ,
        id_sensor: sensor.id_sensor,
        severidad: falla ? 'alta' : null,
        descripcion: `${sensor.nombre}: luz ${lectura.valor ? 'encendida' : 'apagada'} a las ${hora}:00 (hora de Cuba), debia estar ${esNocheSegura ? 'encendida' : 'apagada'}`,
      });
    }
  }

  // Un sensor sin dato (ausente, nulo o ilegible) abre falla; si todos fallan es perdida total
  const total = entrada.sensores.length;
  const perdidaTotal = total > 0 && sinDato.length === total;
  for (const sensor of entrada.sensores) {
    const faltante = sinDato.includes(sensor);
    veredictos.push({
      tipo: TIPO_SIN_DATO,
      id_sensor: sensor.id_sensor,
      severidad: faltante && !perdidaTotal ? 'media' : null,
      descripcion: `${sensor.nombre} no reporto un valor legible`,
    });
  }
  veredictos.push({
    tipo: TIPO_PERDIDA_TOTAL,
    id_sensor: null,
    severidad: perdidaTotal ? 'alta' : null,
    descripcion: `Ningun sensor reporto datos legibles: ${sinDato.map((s) => s.nombre).join(', ')}`,
  });

  // Posicion: solo se evalua si el dispositivo reporto coordenadas validas y la señal tiene posicion fija
  if (
    coordenadaValida(entrada.lectura.latitud, entrada.lectura.longitud) &&
    coordenadaValida(entrada.fija.latitud, entrada.fija.longitud)
  ) {
    const metros = distanciaMetros(
      entrada.fija.latitud,
      entrada.fija.longitud as number,
      entrada.lectura.latitud,
      entrada.lectura.longitud as number,
    );
    const severidad: Severidad | null = metros > DISTANCIA_ALTA_M ? 'alta' : metros > DISTANCIA_MEDIA_M ? 'media' : null;
    veredictos.push({
      tipo: TIPO_POSICION,
      id_sensor: null,
      severidad,
      descripcion: `La señal está a ${Math.round(metros)} m de su posición asignada`,
    });
  }

  return veredictos;
}

// Sensor que dejo de reportar: se evalua por reloj, no por mediciones recibidas
export function severidadSinReporte(ultima: Date, ahora: Date, retrasoMin: number, roturaHoras: number): Severidad | null {
  const minutos = (ahora.getTime() - ultima.getTime()) / 60_000;
  if (minutos >= roturaHoras * 60) return 'alta';
  if (minutos > retrasoMin) return 'media';
  return null;
}
