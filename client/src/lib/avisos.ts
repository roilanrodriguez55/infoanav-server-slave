import { useSyncExternalStore } from 'react';

export type TipoAviso = 'exito' | 'error' | 'info';
export interface Aviso { id: number; tipo: TipoAviso; mensaje: string }

let avisos: Aviso[] = [];
let siguienteId = 1;
const oyentes = new Set<() => void>();
const emitir = () => oyentes.forEach((o) => o());

export function cerrarAviso(id: number) {
  avisos = avisos.filter((a) => a.id !== id);
  emitir();
}

function mostrar(tipo: TipoAviso, mensaje: string) {
  const id = siguienteId++;
  avisos = [...avisos, { id, tipo, mensaje }];
  emitir();
  setTimeout(() => cerrarAviso(id), tipo === 'error' ? 8000 : 4000);
}

// Reemplazo no bloqueante de window.alert.
export const aviso = {
  exito: (mensaje: string) => mostrar('exito', mensaje),
  error: (mensaje: string) => mostrar('error', mensaje),
  info: (mensaje: string) => mostrar('info', mensaje),
};

export function useAvisos(): Aviso[] {
  return useSyncExternalStore(
    (cb) => { oyentes.add(cb); return () => { oyentes.delete(cb); }; },
    () => avisos,
  );
}
