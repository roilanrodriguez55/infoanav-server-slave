import { DEFINICIONES } from './registro';
import type { Pantalla } from './pantallas';

export type { Pantalla };

export const INFORMES: { codigo: string; titulo: string; pantalla: Pantalla }[] = Object.values(DEFINICIONES).map(
  ({ codigo, titulo, pantalla }) => ({ codigo, titulo, pantalla }),
);
