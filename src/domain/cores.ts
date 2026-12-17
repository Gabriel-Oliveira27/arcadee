/** Contas de cor: OKLCH, em que claro, vivo e matiz mudam um sem mexer no outro, e o contraste da WCAG. TypeScript puro. */

type Trio = [number, number, number];
/** Claridade (0 a 1), quanto tem de cor e o matiz em graus. */
export type Oklch = { l: number; c: number; h: number };

export const ehHex = (x: unknown): x is string => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);

const luz = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const semLuz = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const lineares = (hex: string) => [1, 3, 5].map((i) => luz(parseInt(hex.slice(i, i + 2), 16) / 255)) as Trio;

export function paraOklch(hex: string): Oklch {
  const [r, g, b] = lineares(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const z = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, z), h: (Math.atan2(z, a) * 180) / Math.PI };
}

function lineares2({ l, c, h }: Oklch): Trio {
  const [a, z] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
  const L = (l + 0.3963377774 * a + 0.2158037573 * z) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * z) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * z) ** 3;
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
}

const cabe = (t: Trio) => t.every((v) => v > -0.0005 && v < 1.0005);

/** A cor mais próxima que a tela mostra: perde vivacidade, nunca claridade nem matiz. */
export function paraHex({ l, c, h }: Oklch): string {
  const claro = Math.min(1, Math.max(0, l));
  let [de, ate] = [0, Math.max(0, c)];
  if (cabe(lineares2({ l: claro, c: ate, h }))) de = ate;
  else
    for (let i = 0; i < 20; i++) {
      const meio = (de + ate) / 2;
      if (cabe(lineares2({ l: claro, c: meio, h }))) de = meio;
      else ate = meio;
    }
  return `#${lineares2({ l: claro, c: de, h })
    .map((v) => Math.round(Math.min(1, Math.max(0, semLuz(Math.max(0, v)))) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

const brilho = (hex: string) => {
  const [r, g, b] = lineares(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** De 1 (iguais) a 21 (preto no branco). Texto comum pede 4,5. */
export function contraste(a: string, b: string) {
  const [x, y] = [brilho(a), brilho(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Quanto duas cores se parecem aos olhos: perto de 0 são a mesma; de 0,15 em diante ninguém confunde. */
export function distancia(a: string, b: string) {
  const [x, y] = [paraOklch(a), paraOklch(b)];
  const eixo = (o: Oklch, f: (g: number) => number) => o.c * f((o.h * Math.PI) / 180);
  return Math.hypot(x.l - y.l, eixo(x, Math.cos) - eixo(y, Math.cos), eixo(x, Math.sin) - eixo(y, Math.sin));
}

/** A mesma cor, escura só até ter `minimo` de contraste com o fundo claro. */
export function escurecerAte(hex: string, fundo: string, minimo: number) {
  if (contraste(hex, fundo) >= minimo) return hex;
  const cor = paraOklch(hex);
  let [de, ate] = [0, cor.l];
  for (let i = 0; i < 20; i++) {
    const meio = (de + ate) / 2;
    if (contraste(paraHex({ ...cor, l: meio }), fundo) >= minimo) de = meio;
    else ate = meio;
  }
  return paraHex({ ...cor, l: de });
}

/**
 * O tom que está para `base` como `tom` está para `modelo`. Mais claro que o modelo, anda a mesma parte do caminho até o
 * branco; mais escuro, a mesma parte até o preto. Com a própria cor do modelo, devolve o próprio tom.
 */
export function comoNoModelo(base: string, modelo: string, tom: string) {
  const [b, m, t] = [paraOklch(base), paraOklch(modelo), paraOklch(tom)];
  return paraHex({
    l: t.l >= m.l ? b.l + (1 - b.l) * ((t.l - m.l) / (1 - m.l)) : b.l * (t.l / m.l),
    c: b.c * (t.c / m.c),
    h: b.h + t.h - m.h,
  });
}
