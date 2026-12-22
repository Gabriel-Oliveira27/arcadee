/**
 * Uma cartela por celular. Cada cartela guarda de onde veio (`origem`, um resumo do IP) e como é o aparelho (`aparelho`, um
 * resumo de tela, processador e fuso, que são os mesmos em qualquer navegador do mesmo celular). Os dois juntos são "o
 * celular". Sem internet, cada celular tem o seu IP na rede da festa, e isso basta para segurar: o mesmo celular abre a
 * mesma cartela. Pela internet, todo mundo no Wi-Fi do local divide o IP, e dois celulares do mesmo modelo parecem um só:
 * por isso lá ninguém é barrado, e a central só avisa quem pode ser do mesmo celular.
 */

export type CartelaDoCelular = { id: string; codigo: number; origem: string | null; aparelho: string | null; extras: number };

/** O que o celular manda sobre si: texto curto, só com o que um navegador conta de qualquer aparelho. */
export function tracosValidos(t: unknown): string | null {
  return typeof t === 'string' && t.length >= 5 && t.length <= 200 && /^[\w|.:/+-]+$/.test(t) ? t : null;
}

/** As duas metades juntas; sem uma delas, a cartela não entra em grupo nenhum. */
export const chaveDoCelular = (c: Pick<CartelaDoCelular, 'origem' | 'aparelho'>) => (c.origem && c.aparelho ? `${c.origem}:${c.aparelho}` : null);

/** Quantas o celular ainda pode pegar: uma, mais as que quem organiza liberou, menos as que já tem. */
export const livresNoCelular = (doCelular: Pick<CartelaDoCelular, 'extras'>[]) =>
  Math.max(0, 1 + doCelular.reduce((s, c) => s + c.extras, 0) - doCelular.length);

/** Para cada cartela: as outras do mesmo celular (pelo número) e quantas ele ainda pode pegar. */
export function gruposDeCelular(cartelas: CartelaDoCelular[]) {
  const grupos = new Map<string, CartelaDoCelular[]>();
  for (const c of cartelas) {
    const k = chaveDoCelular(c);
    if (k) grupos.set(k, [...(grupos.get(k) ?? []), c]);
  }
  return new Map(
    cartelas.map((c) => {
      const grupo = grupos.get(chaveDoCelular(c) ?? '') ?? [c];
      const outras = grupo.filter((o) => o.id !== c.id).map((o) => o.codigo).sort((a, b) => a - b);
      return [c.id, { outras, livres: chaveDoCelular(c) ? livresNoCelular(grupo) : 0 }] as const;
    }),
  );
}

/** "Maria Souza" e "maria  souza" são a mesma pessoa; "Maria" e "Mariana", não. */
const comparavel = (nome: string) =>
  nome
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
export const mesmoNome = (a: string, b: string) => comparavel(a) !== '' && comparavel(a) === comparavel(b);
