/** A revisão no celular: o que falta marcar e quando ele ajuda a achar. TypeScript puro. */

/** Tempo sem marcar nada, na revisão, até aparecer o "Revisar minha cartela". */
export const ESPERA_REVISAR_MS = 15_000;

type Conjunto = { has(numero: number): boolean };

/** Os números da cartela que já saíram e ainda não foram marcados. A casa livre (0) não conta. */
export const faltamMarcar = (numeros: number[], sairam: Conjunto, marcados: Conjunto) =>
  numeros.filter((n) => n && sairam.has(n) && !marcados.has(n));
