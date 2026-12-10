import { createHash, timingSafeEqual } from 'node:crypto';

import { type RequestHandler, Router } from 'express';
import { z } from 'zod';

import { env } from '../../config/env.ts';
import { authenticate } from '../../middleware/authenticate.ts';
import { HttpError } from '../../middleware/errors.ts';
import { monitoreoRateLimiter } from '../../middleware/rateLimit.ts';
import { requireRole } from '../../middleware/requireRole.ts';
import { recalcularCuartiles } from './cuartiles.service.ts';
import { registrarMedicion } from './monitoreo.service.ts';

const MAX_CLAVES = 50;
const MARGEN_FUTURO_S = 5 * 60;
// 2020-01-01: un timestamp en milisegundos o en cero se rechaza en vez de guardarse con fecha absurda
const TIMESTAMP_MINIMO_S = 1_577_836_800;

const valorSensor = z.union([z.string().max(100), z.number().finite(), z.boolean(), z.null()]);

// cod_lsm es el nombre que mandan los dispositivos del SMSM; codigo_lsm el de Infoanav
const esquemaMedicion = z.looseObject({
  codigo_lsm: z.string().trim().min(1).max(150).optional(),
  cod_lsm: z.string().trim().min(1).max(150).optional(),
  timestamp: z.number().int(),
});

const hash = (texto: string): Buffer => createHash('sha256').update(texto).digest();

const exigirClave: RequestHandler = (req, _res, next) => {
  const clave = env.MONITOREO_INGEST_KEY;
  if (clave === undefined) throw new HttpError(503, 'La ingesta de monitoreo no esta habilitada');
  // Comparar hashes de igual largo: no filtra la longitud de la clave ni el punto donde difiere
  if (!timingSafeEqual(hash(req.get('x-api-key') ?? ''), hash(clave))) throw new HttpError(401, 'Clave invalida');
  next();
};

export const monitoreoRouter = Router();

monitoreoRouter.post('/mediciones', monitoreoRateLimiter, exigirClave, async (req, res) => {
  const { codigo_lsm, cod_lsm, timestamp, ...resto } = esquemaMedicion.parse(req.body);
  const codigo = codigo_lsm ?? cod_lsm;
  if (codigo === undefined) throw new HttpError(400, 'Falta codigo_lsm');

  if (timestamp < TIMESTAMP_MINIMO_S || timestamp > Date.now() / 1000 + MARGEN_FUTURO_S) {
    throw new HttpError(400, 'timestamp invalido: debe ser en segundos y no estar en el futuro');
  }
  if (Object.keys(resto).length > MAX_CLAVES) throw new HttpError(400, 'Demasiadas claves de sensor');

  const valores: Record<string, string | null> = {};
  for (const [clave, bruto] of Object.entries(resto)) {
    const valor = valorSensor.parse(bruto);
    valores[clave] = valor === null ? null : String(valor);
  }

  const resultado = await registrarMedicion({ codigo_lsm: codigo, timestamp, valores });
  res.status(201).json(resultado);
});

// Recalculo manual de limites por cuartiles (el automatico corre una vez al dia, ver start.ts)
monitoreoRouter.post('/cuartiles/recalcular', authenticate, requireRole('administrador'), async (_req, res) => {
  const sensores = await recalcularCuartiles();
  res.json({ calculados: sensores.filter((sensor) => sensor.aplicado).length, sensores });
});
