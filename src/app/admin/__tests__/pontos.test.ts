import { describe, expect, it } from 'vitest';
import { coresDaMarca, ehRedondo, enche, leituraDe, semMargem, temFundo, tonsDe, type Pontos } from '../marca/pontos';

type Cor = [number, number, number, number];
const NADA: Cor = [0, 0, 0, 0];
const BRANCO: Cor = [255, 255, 255, 255];
const AZUL: Cor = [49, 39, 131, 255];
const VERMELHO: Cor = [227, 6, 19, 255];

/** Uma imagem em que cada ponto sai de uma conta. */
function pintar(width: number, height: number, ponto: (x: number, y: number) => Cor): Pontos {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set(ponto(x, y), (y * width + x) * 4);
  return { data, width, height };
}
const naElipse = (w: number, h: number) => (x: number, y: number) => Math.hypot((x + 0.5) / (w / 2) - 1, (y + 0.5) / (h / 2) - 1) <= 1;
const noMeio = (x: number, y: number) => x >= 20 && x < 60 && y >= 30 && y < 50;

describe('ler a imagem enviada', () => {
  it('corta a margem, transparente ou de uma cor só', () => {
    const caixa = { x: 20, y: 30, largura: 40, altura: 20 };
    expect(semMargem(pintar(100, 80, (x, y) => (noMeio(x, y) ? AZUL : NADA)))).toEqual(caixa);
    const comFundo = pintar(100, 80, (x, y) => (noMeio(x, y) ? AZUL : BRANCO));
    expect(temFundo(comFundo)).toBe(true);
    expect(semMargem(comFundo)).toEqual(caixa);
    expect(semMargem(pintar(10, 10, () => NADA))).toBeNull();
    expect(semMargem(pintar(10, 10, () => BRANCO))).toBeNull();
  });

  it('sabe o que é redondo e o que enche a caixa', () => {
    const dentro = naElipse(200, 114);
    const oval = pintar(200, 114, (x, y) => (dentro(x, y) ? VERMELHO : NADA));
    expect(ehRedondo(oval)).toBe(true);
    expect(enche(oval)).toBe(false);
    const quadro = pintar(100, 100, () => AZUL);
    expect(ehRedondo(quadro)).toBe(false);
    expect(enche(quadro)).toBe(true);
    // Um anel não é um disco cheio: a plaquinha redonda cortaria o que está no meio dele.
    expect(ehRedondo(pintar(100, 100, (x, y) => (naElipse(100, 100)(x, y) && Math.hypot(x - 50, y - 50) > 30 ? AZUL : NADA)))).toBe(false);
  });

  it('acha as cores da marca e deixa o branco e o cinza de fora', () => {
    const tons = tonsDe(pintar(100, 100, (_, y) => (y < 50 ? BRANCO : y < 80 ? AZUL : y < 95 ? VERMELHO : [120, 120, 120, 255])));
    expect(tons[0].cor).toBe('#ffffff');
    expect(tons.reduce((s, t) => s + t.parte, 0)).toBeCloseTo(1);
    expect(coresDaMarca(tons)).toEqual(['#312783', '#e30613']);
  });

  it('mede se o desenho aparece em cada fundo', () => {
    const escuro = leituraDe(tonsDe(pintar(40, 40, () => AZUL)), '#2a2172');
    expect(escuro).toEqual({ noPalco: 0, noBranco: 1 });
    const claro = leituraDe(tonsDe(pintar(40, 40, () => BRANCO)), '#2a2172');
    expect(claro).toEqual({ noPalco: 1, noBranco: 0 });
  });
});
