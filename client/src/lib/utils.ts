import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function esVacio(valor: unknown): boolean {
  if (typeof valor === "number") return Number.isNaN(valor);
  if (valor === null || valor === undefined) return true;
  return typeof valor === "string" && valor.trim() === "";
}

// Solo se ve tras un intento de envio: el <form> lleva `group/form` y `data-intentado={intentado}`.
export const CAMPO_PENDIENTE =
  "group-data-[intentado=true]/form:border-orange-400 group-data-[intentado=true]/form:bg-orange-50 group-data-[intentado=true]/form:focus-visible:ring-orange-400 dark:group-data-[intentado=true]/form:border-orange-500 dark:group-data-[intentado=true]/form:bg-orange-950/30";

// Error de campo obligatorio: el `!` gana al naranja de CAMPO_PENDIENTE.
export const CAMPO_ERROR = "border-red-500! focus-visible:ring-red-500!";

// Código LSM seguido del nombre; la señal puede no tener nombre.
export function etiquetaSenal(codigo: string | null | undefined, nombre: string | null | undefined): string {
  const cod = codigo ?? '';
  return nombre ? `${cod} - ${nombre}` : cod;
}

// Código LSM: "LSM-" + dígitos, guiones y una sola coma decimal (el punto se vuelve coma). Vacío si no hay número.
export function formatearCodigoLsm(valor: string): string {
  const limpio = valor.replace(/^\s*LSM-?/i, '').replace(/\./g, ',').replace(/[^\d,-]/g, '');
  const i = limpio.indexOf(',');
  const resto = i < 0 ? limpio : limpio.slice(0, i + 1) + limpio.slice(i + 1).replace(/,/g, '');
  return resto ? `LSM-${resto}` : '';
}
