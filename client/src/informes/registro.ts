import { DEFINICIONES_FALLAS_MANT, type DefinicionInforme } from './definiciones';
import { DEFINICIONES_SENALES } from './def/senales';
import { DEFINICIONES_PLAN } from './def/plan';
import { DEFINICIONES_HECHOS } from './def/hechos';
import { DEFINICIONES_EQUIPAMIENTO } from './def/equipamiento';
import { DEFINICIONES_FLOTA } from './def/flota';
import { DEFINICIONES_DOCUMENTACION } from './def/documentacion';
import { DEFINICIONES_FALLAS } from './def/fallas';
import { DEFINICIONES_MANTENIMIENTOS } from './def/mantenimientos';
import { DEFINICIONES_EQUIPAMIENTO_B } from './def/equipamiento-b';
import { DEFINICIONES_ESTADISTICAS } from './def/estadisticas';

// Un archivo por pantalla en informes/def; aqui se juntan por codigo.
export const DEFINICIONES: Record<string, DefinicionInforme> = {
  ...DEFINICIONES_FALLAS_MANT,
  ...DEFINICIONES_SENALES,
  ...DEFINICIONES_PLAN,
  ...DEFINICIONES_HECHOS,
  ...DEFINICIONES_EQUIPAMIENTO,
  ...DEFINICIONES_FLOTA,
  ...DEFINICIONES_DOCUMENTACION,
  ...DEFINICIONES_FALLAS,
  ...DEFINICIONES_MANTENIMIENTOS,
  ...DEFINICIONES_EQUIPAMIENTO_B,
  ...DEFINICIONES_ESTADISTICAS,
};
