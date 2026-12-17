import { contraste, distancia, paraOklch } from '@/domain/cores';
import { CONTRASTE_DE_MANCHA, type Leitura } from '@/domain/marca';

/** Os pontos de uma imagem, em RGBA: é o que o canvas devolve. */
export type Pontos = { data: Uint8ClampedArray; width: number; height: number };
export type Caixa = { x: number; y: number; largura: number; altura: number };

/** Menos que isto de opacidade é sobra da borda suavizada. */
const VISIVEL = 24;
const hex = (d: Uint8ClampedArray, i: number) => `#${[d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const perto = (d: Uint8ClampedArray, i: number, j: number) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) < 30;

/** A imagem tem um fundo de uma cor só, em vez de transparente: os quatro cantos são opacos e iguais. */
export function temFundo({ data, width, height }: Pontos) {
  const cantos = [0, width - 1, (height - 1) * width, height * width - 1].map((i) => i * 4);
  return cantos.every((i) => data[i + 3] > 250 && perto(data, i, cantos[0]));
}

/** Onde o desenho está de verdade, sem a margem em volta. Nulo: a imagem está vazia. */
export function semMargem(p: Pontos): Caixa | null {
  const fundo = temFundo(p);
  let [x0, y0, x1, y1] = [p.width, p.height, -1, -1];
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) {
      const i = (y * p.width + x) * 4;
      if (fundo ? perto(p.data, i, 0) : p.data[i + 3] <= VISIVEL) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  return x1 < 0 ? null : { x: x0, y: y0, largura: x1 - x0 + 1, altura: y1 - y0 + 1 };
}

/** O desenho enche a elipse que cabe na caixa dele, e só ela: a plaquinha que vai atrás também é redonda. */
export function ehRedondo({ data, width, height }: Pontos) {
  let [dentro, cheios, sobra, fora] = [0, 0, 0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const raio = Math.hypot((x + 0.5) / (width / 2) - 1, (y + 0.5) / (height / 2) - 1);
      const tinta = data[(y * width + x) * 4 + 3] > 128;
      if (raio < 0.97) {
        dentro++;
        if (tinta) cheios++;
      } else if (raio > 1.04) {
        fora++;
        if (tinta) sobra++;
      }
    }
  return cheios / dentro > 0.9 && sobra < fora * 0.04;
}

/** O desenho enche a caixa toda, como o ícone de um aplicativo. */
export function enche({ data, width, height }: Pontos) {
  let cheios = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) cheios++;
  return cheios / (width * height) > 0.93;
}

/** As cores do desenho, juntas em tons parecidos: cada uma com a parte que ocupa. Da que mais aparece para a que menos. */
export function tonsDe({ data }: Pontos): { cor: string; parte: number }[] {
  const montes = new Map<number, { r: number; g: number; b: number; n: number }>();
  let total = 0;
  // Uns vinte mil pontos bastam, espalhados pela imagem toda.
  const salto = Math.max(1, Math.floor(data.length / 4 / 20_000)) * 4;
  for (let i = 0; i < data.length; i += salto) {
    if (data[i + 3] < 200) continue;
    const chave = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const m = montes.get(chave) ?? { r: 0, g: 0, b: 0, n: 0 };
    m.r += data[i];
    m.g += data[i + 1];
    m.b += data[i + 2];
    m.n++;
    total++;
    montes.set(chave, m);
  }
  const tons: { cor: string; parte: number }[] = [];
  for (const m of [...montes.values()].sort((a, b) => b.n - a.n)) {
    const cor = hex(new Uint8ClampedArray([m.r / m.n, m.g / m.n, m.b / m.n]), 0);
    const igual = tons.find((t) => distancia(t.cor, cor) < 0.09);
    if (igual) igual.parte += m.n / total;
    else tons.push({ cor, parte: m.n / total });
  }
  return tons.sort((a, b) => b.parte - a.parte);
}

/** Quanto do desenho aparece sobre a cor principal e sobre o branco. */
export function leituraDe(tons: ReturnType<typeof tonsDe>, palco: string): Leitura {
  const sobre = (fundo: string) => tons.reduce((s, t) => s + (contraste(t.cor, fundo) >= CONTRASTE_DE_MANCHA ? t.parte : 0), 0);
  return { noPalco: sobre(palco), noBranco: sobre('#ffffff') };
}

/** As cores que servem para a marca: as que têm cor mesmo, e não os brancos, pretos e cinzas em volta. */
export const coresDaMarca = (tons: ReturnType<typeof tonsDe>) =>
  tons
    .filter(({ cor, parte }) => parte > 0.02 && paraOklch(cor).c > 0.04 && paraOklch(cor).l < 0.95)
    .slice(0, 5)
    .map((t) => t.cor);
