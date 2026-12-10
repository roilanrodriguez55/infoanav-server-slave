import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  detectar,
  distanciaMetros,
  fechaLocalCuba,
  horaEnCuba,
  interpretar,
  severidadSinReporte,
  TIPO_BAJO_LIMITE,
  TIPO_LUZ,
  TIPO_PERDIDA_TOTAL,
  TIPO_POSICION,
  TIPO_SIN_DATO,
  TIPO_SOBRE_LIMITE,
  type EntradaDeteccion,
  type SensorConfig,
} from './detector.ts';

const temp: SensorConfig = {
  id_sensor: 'temp',
  nombre: 'Temperatura',
  clave_medicion: 'temp',
  unidad: 'Grados Celsius',
  limite_inferior: 10,
  limite_superior: 40,
};
const luz: SensorConfig = {
  id_sensor: 'luz',
  nombre: 'Luz',
  clave_medicion: 'light',
  unidad: 'Booleano',
  limite_inferior: null,
  limite_superior: null,
};

// 2026-07-01 en Cuba es UTC-4 (horario de verano)
const MEDIANOCHE = new Date('2026-07-01T04:00:00Z'); // 00:00 Cuba
const MEDIODIA = new Date('2026-07-01T16:00:00Z'); // 12:00 Cuba
const ATARDECER = new Date('2026-07-01T22:00:00Z'); // 18:00 Cuba

function entrada(parcial: Partial<EntradaDeteccion> & Pick<EntradaDeteccion, 'valores'>): EntradaDeteccion {
  return {
    sensores: [temp, luz],
    fecha: MEDIODIA,
    fija: { latitud: 23.0, longitud: -82.0 },
    lectura: { latitud: null, longitud: null },
    ...parcial,
  };
}

const activos = (e: EntradaDeteccion) => detectar(e).filter((v) => v.severidad !== null);
const de = (e: EntradaDeteccion, tipo: string, id: string | null = null) =>
  detectar(e).find((v) => v.tipo === tipo && v.id_sensor === id);

test('interpretar: booleano estricto, numero y basura', () => {
  assert.deepEqual(interpretar('false', 'Booleano'), { tipo: 'booleano', valor: false });
  assert.deepEqual(interpretar('1', 'Booleano'), { tipo: 'booleano', valor: true });
  assert.deepEqual(interpretar('quiza', 'Booleano'), { tipo: 'invalida' });
  assert.deepEqual(interpretar('25.5', 'Grados Celsius'), { tipo: 'numero', valor: 25.5 });
  assert.deepEqual(interpretar('abc', 'Grados Celsius'), { tipo: 'invalida' });
  assert.deepEqual(interpretar('Infinity', 'Grados Celsius'), { tipo: 'invalida' });
  assert.equal(interpretar('', 'Grados Celsius'), null);
  assert.equal(interpretar(null, 'Grados Celsius'), null);
});

test('horaEnCuba respeta el horario de Cuba', () => {
  assert.equal(horaEnCuba(MEDIANOCHE), 0);
  assert.equal(horaEnCuba(MEDIODIA), 12);
  assert.equal(horaEnCuba(new Date('2026-01-01T05:00:00Z')), 0); // invierno UTC-5
});

test('fechaLocalCuba da la hora de pared de Cuba', () => {
  assert.equal(fechaLocalCuba(new Date('2026-12-09T17:00:00Z')), '2026-12-09 12:00:00');
  assert.equal(fechaLocalCuba(new Date('2026-07-01T16:00:00Z')), '2026-07-01 12:00:00');
});

test('sin fallas con valores normales', () => {
  const e = entrada({ valores: new Map([['temp', '25'], ['luz', 'false']]) });
  assert.deepEqual(activos(e), []);
});

test('bajo y sobre limite con su severidad', () => {
  assert.equal(de(entrada({ valores: new Map([['temp', '5'], ['luz', 'false']]) }), TIPO_BAJO_LIMITE, 'temp')?.severidad, 'alta');
  assert.equal(de(entrada({ valores: new Map([['temp', '50'], ['luz', 'false']]) }), TIPO_SOBRE_LIMITE, 'temp')?.severidad, 'alta');
  // El limite exacto no es falla
  assert.equal(de(entrada({ valores: new Map([['temp', '10'], ['luz', 'false']]) }), TIPO_BAJO_LIMITE, 'temp')?.severidad, null);
  // Sensor sin limites: no hay veredicto
  const sinLimites = { ...temp, limite_inferior: null, limite_superior: null };
  const e = entrada({ sensores: [sinLimites], valores: new Map([['temp', '999']]) });
  assert.equal(de(e, TIPO_SOBRE_LIMITE, 'temp'), undefined);
});

test('luz: de noche apagada es falla, de dia encendida es falla, en el crepusculo no se evalua', () => {
  const valores = (v: string) => new Map([['temp', '25'], ['luz', v]]);
  assert.equal(de(entrada({ fecha: MEDIANOCHE, valores: valores('false') }), TIPO_LUZ, 'luz')?.severidad, 'alta');
  assert.equal(de(entrada({ fecha: MEDIANOCHE, valores: valores('true') }), TIPO_LUZ, 'luz')?.severidad, null);
  assert.equal(de(entrada({ fecha: MEDIODIA, valores: valores('true') }), TIPO_LUZ, 'luz')?.severidad, 'alta');
  assert.equal(de(entrada({ fecha: MEDIODIA, valores: valores('false') }), TIPO_LUZ, 'luz')?.severidad, null);
  assert.equal(de(entrada({ fecha: ATARDECER, valores: valores('true') }), TIPO_LUZ, 'luz'), undefined);
  assert.equal(de(entrada({ fecha: ATARDECER, valores: valores('false') }), TIPO_LUZ, 'luz'), undefined);
});

test('luz con texto "false" no se interpreta como encendida', () => {
  const e = entrada({ fecha: MEDIODIA, valores: new Map([['temp', '25'], ['luz', 'false']]) });
  assert.equal(de(e, TIPO_LUZ, 'luz')?.severidad, null);
});

test('un sensor sin dato es falla media y no evalua sus limites', () => {
  const e = entrada({ valores: new Map([['temp', null], ['luz', 'false']]) });
  assert.equal(de(e, TIPO_SIN_DATO, 'temp')?.severidad, 'media');
  assert.equal(de(e, TIPO_SIN_DATO, 'luz')?.severidad, null);
  assert.equal(de(e, TIPO_BAJO_LIMITE, 'temp'), undefined);
  assert.equal(de(e, TIPO_PERDIDA_TOTAL)?.severidad, null);
});

test('valor ilegible cuenta como sin dato', () => {
  const e = entrada({ valores: new Map([['temp', 'abc'], ['luz', 'false']]) });
  assert.equal(de(e, TIPO_SIN_DATO, 'temp')?.severidad, 'media');
});

test('todos los sensores sin dato es perdida total y no fallas parciales', () => {
  const e = entrada({ valores: new Map() });
  assert.equal(de(e, TIPO_PERDIDA_TOTAL)?.severidad, 'alta');
  assert.equal(de(e, TIPO_SIN_DATO, 'temp')?.severidad, null);
  assert.equal(de(e, TIPO_SIN_DATO, 'luz')?.severidad, null);
});

test('posicion: umbrales de 15 y 20 m, y no se evalua sin coordenadas', () => {
  const base = { valores: new Map([['temp', '25'], ['luz', 'false']]) };
  const aMetros = (m: number) => ({ latitud: 23.0 + m / 111_320, longitud: -82.0 });
  assert.equal(de(entrada({ ...base, lectura: aMetros(5) }), TIPO_POSICION)?.severidad, null);
  assert.equal(de(entrada({ ...base, lectura: aMetros(17) }), TIPO_POSICION)?.severidad, 'media');
  assert.equal(de(entrada({ ...base, lectura: aMetros(40) }), TIPO_POSICION)?.severidad, 'alta');
  assert.equal(de(entrada(base), TIPO_POSICION), undefined);
  assert.equal(de(entrada({ ...base, lectura: { latitud: 95, longitud: 0 } }), TIPO_POSICION), undefined);
  assert.equal(de(entrada({ ...base, fija: { latitud: null, longitud: null }, lectura: aMetros(40) }), TIPO_POSICION), undefined);
});

test('distanciaMetros: un grado de latitud son unos 111 km', () => {
  const m = distanciaMetros(0, 0, 1, 0);
  assert.ok(m > 111_000 && m < 111_400);
});

test('sin reporte: media pasada la hora, alta pasadas 24 h', () => {
  const ahora = new Date('2026-07-02T00:00:00Z');
  const hace = (min: number) => new Date(ahora.getTime() - min * 60_000);
  assert.equal(severidadSinReporte(hace(30), ahora, 60, 24), null);
  assert.equal(severidadSinReporte(hace(61), ahora, 60, 24), 'media');
  assert.equal(severidadSinReporte(hace(24 * 60), ahora, 60, 24), 'alta');
});
