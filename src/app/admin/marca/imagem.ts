import type { Imagem, Peca } from '@/domain/marca';
import { ehRedondo, enche, leituraDe, semMargem, temFundo, tonsDe } from './pontos';

/** Uma imagem pronta para enviar, e para a prévia: PNG dentro do próprio endereço. */
export type ImagemNova = Omit<Imagem, 'versao' | 'previa'> & { previa: string; tons: ReturnType<typeof tonsDe>; comFundo: boolean };

/** O espaço de cada imagem, em pontos: o dobro do maior tamanho em que ela aparece. */
const MAIOR: Record<Exclude<Peca, 'icone'>, [largura: number, altura: number]> = { simbolo: [560, 560], logotipo: [900, 300] };
const LADO_DO_ICONE = 192;
/** Em letras de base64. O servidor recusa acima de 400 KB (src/app/api/admin/marca/route.ts). */
const MAIOR_PNG = 400_000;

function tela(largura: number, altura: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(largura));
  c.height = Math.max(1, Math.round(altura));
  const p = c.getContext('2d', { willReadFrequently: true });
  if (!p) throw new Error('Este navegador não consegue preparar a imagem. Tente por outro.');
  p.imageSmoothingQuality = 'high';
  return { c, p };
}

async function abrir(endereco: string) {
  const img = new Image();
  img.src = endereco;
  await img.decode().catch(() => {
    throw new Error('Não deu para abrir esse arquivo como imagem. Envie um PNG, SVG, JPG ou WebP.');
  });
  return img;
}

/** Corta a margem, deixa no tamanho que o site usa e lê as cores. Tudo no navegador: o servidor só recebe o PNG pronto. */
export async function prepararImagem(arquivo: Blob, peca: Exclude<Peca, 'icone'>): Promise<ImagemNova> {
  const endereco = URL.createObjectURL(arquivo);
  try {
    const img = await abrir(endereco);
    // Um SVG pode não dizer o tamanho, e cresce sem perder a nitidez; as fotos só diminuem.
    const [w, h] = [img.naturalWidth || 512, img.naturalHeight || 512];
    const escala = arquivo.type === 'image/svg+xml' ? 1200 / Math.max(w, h) : Math.min(1, 1600 / Math.max(w, h));
    const { c, p } = tela(w * escala, h * escala);
    p.drawImage(img, 0, 0, c.width, c.height);
    const pontos = p.getImageData(0, 0, c.width, c.height);
    const caixa = semMargem(pontos);
    if (!caixa) throw new Error('A imagem está vazia: só tem fundo.');
    for (let [maxL, maxA] = MAIOR[peca]; ; maxL *= 0.8, maxA *= 0.8) {
      const cabe = Math.min(1, maxL / caixa.largura, maxA / caixa.altura);
      const { c: pronta, p: q } = tela(caixa.largura * cabe, caixa.altura * cabe);
      q.drawImage(c, caixa.x, caixa.y, caixa.largura, caixa.altura, 0, 0, pronta.width, pronta.height);
      const previa = pronta.toDataURL('image/png');
      if (previa.length > MAIOR_PNG) continue;
      const prontos = q.getImageData(0, 0, pronta.width, pronta.height);
      return {
        previa,
        largura: pronta.width,
        altura: pronta.height,
        ...(peca === 'simbolo' && ehRedondo(prontos) && { redondo: true as const }),
        tons: tonsDe(prontos),
        comFundo: temFundo(pontos),
      };
    }
  } finally {
    URL.revokeObjectURL(endereco);
  }
}

/** O ícone da aba e da tela inicial do celular: o símbolo num quadrado, sobre o fundo em que ele aparece. */
export async function iconeDo(simbolo: ImagemNova, palco: string): Promise<ImagemNova> {
  const img = await abrir(simbolo.previa);
  const { c, p } = tela(LADO_DO_ICONE, LADO_DO_ICONE);
  const { c: medir, p: m } = tela(simbolo.largura, simbolo.altura);
  m.drawImage(img, 0, 0);
  const inteiro = Math.abs(simbolo.largura / simbolo.altura - 1) < 0.08 && enche(m.getImageData(0, 0, medir.width, medir.height));
  if (!inteiro) {
    const { noBranco, noPalco } = leituraDe(simbolo.tons, palco);
    p.fillStyle = noBranco >= noPalco ? '#ffffff' : palco;
    p.beginPath();
    p.roundRect(0, 0, LADO_DO_ICONE, LADO_DO_ICONE, LADO_DO_ICONE * 0.2);
    p.fill();
  }
  const espaco = LADO_DO_ICONE * (inteiro ? 1 : 0.82);
  const cabe = Math.min(espaco / simbolo.largura, espaco / simbolo.altura);
  const [w, h] = [simbolo.largura * cabe, simbolo.altura * cabe];
  p.drawImage(img, (LADO_DO_ICONE - w) / 2, (LADO_DO_ICONE - h) / 2, w, h);
  return { previa: c.toDataURL('image/png'), largura: LADO_DO_ICONE, altura: LADO_DO_ICONE, tons: [], comFundo: false };
}
