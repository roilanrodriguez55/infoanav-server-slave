import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calcularCuartiles, estaCercaDeHoraMuestra, minutosDelDiaEnCuba } from './cuartiles.ts';

const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test('cuartiles con percentiles interpolados (mismo metodo del SMSM)', () => {
  const c = calcularCuartiles([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(cerca(c.q1, 3.25));
  assert.ok(cerca(c.mediana, 5.5));
  assert.ok(cerca(c.q3, 7.75));
  assert.ok(cerca(c.iqr, 4.5));
  assert.ok(cerca(c.limiteInferior, 3.25 - 6.75));
  assert.ok(cerca(c.limiteSuperior, 7.75 + 6.75));
  assert.equal(c.atipicos, 0);
});

test('un valor lejano es atipico y no cambia los cuartiles centrales', () => {
  const c = calcularCuartiles([20, 21, 22, 23, 24, 25, 26, 27, 28, 100]);
  assert.equal(c.atipicos, 1);
  assert.ok(c.limiteSuperior < 100);
});

test('el orden de entrada no importa y no se modifica el arreglo', () => {
  const datos = [9, 1, 5, 3, 7];
  const copia = [...datos];
  assert.deepEqual(calcularCuartiles(datos), calcularCuartiles([1, 3, 5, 7, 9]));
  assert.deepEqual(datos, copia);
});

test('datos iguales dan IQR 0 (el servicio no aplica esos limites)', () => {
  const c = calcularCuartiles([22, 22, 22, 22]);
  assert.equal(c.iqr, 0);
  assert.equal(c.limiteInferior, 22);
  assert.equal(c.limiteSuperior, 22);
});

test('horas de muestra: 00:00, 08:00 y 16:00 con margen de 30 min, circular en medianoche', () => {
  const min = (h: number, m: number) => h * 60 + m;
  assert.equal(estaCercaDeHoraMuestra(min(8, 0)), true);
  assert.equal(estaCercaDeHoraMuestra(min(8, 30)), true);
  assert.equal(estaCercaDeHoraMuestra(min(8, 31)), false);
  assert.equal(estaCercaDeHoraMuestra(min(15, 30)), true);
  assert.equal(estaCercaDeHoraMuestra(min(16, 45)), false);
  assert.equal(estaCercaDeHoraMuestra(min(23, 45)), true);
  assert.equal(estaCercaDeHoraMuestra(min(0, 20)), true);
  assert.equal(estaCercaDeHoraMuestra(min(12, 0)), false);
});

test('minutosDelDiaEnCuba usa la hora de Cuba, no la del servidor', () => {
  assert.equal(minutosDelDiaEnCuba(new Date('2026-12-09T13:00:00Z')), 8 * 60); // UTC-5 en invierno
  assert.equal(minutosDelDiaEnCuba(new Date('2026-07-01T12:30:00Z')), 8 * 60 + 30); // UTC-4 en verano
});
