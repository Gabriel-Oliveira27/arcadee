import { MARCA_PADRAO, paletaDa, type Tom } from '@/domain/marca';

/**
 * O clima do site vai no <html data-tema> e as cores da marca no estilo dele (src/app/layout.tsx), e quase tudo muda só no CSS:
 * `.so-natal` aparece só no Natal. Isto é para o que o CSS não alcança, como os sons e os desenhos em canvas.
 */
export const climaDeNatal = () => typeof document !== 'undefined' && document.documentElement.dataset.tema === 'natal';

const lidas = new Map<Tom, string>();
/** Um tom da marca, em #rrggbb. Cada um é lido uma vez: quando a marca muda, a página recarrega. */
export function corDaMarca(tom: Tom): string {
  let cor = lidas.get(tom);
  if (!cor) {
    const noSite = typeof document === 'undefined' ? '' : document.documentElement.style.getPropertyValue(`--color-${tom}`).trim();
    cor = noSite || paletaDa(MARCA_PADRAO)[tom];
    lidas.set(tom, cor);
  }
  return cor;
}
/** A mesma cor, transparente. */
export const comAlfa = (cor: string, alfa: number) => `${cor}${Math.round(alfa * 255).toString(16).padStart(2, '0')}`;
