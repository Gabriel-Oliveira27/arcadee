import { NextResponse } from 'next/server';
import { ehPeca, paletaDa, simboloDaCentral } from '@/domain/marca';
import { ajustesDoSite, imagemDaMarca } from '@/server/site';

export const dynamic = 'force-dynamic';

/** O endereço muda quando a imagem muda (?v=), então ela pode ficar guardada para sempre no navegador e na borda. */
const SEMPRE = 'public, max-age=31536000, s-maxage=31536000, immutable';
const UM_MINUTO = 'public, max-age=60';

/**
 * GET /marca/simbolo, /marca/logotipo e /marca/icone: as imagens da marca, que ficam no banco (Administrar, Marca). Sem um
 * símbolo da empresa, vai o desenho da central nas cores dela. Aberto a todo mundo: a tela de entrada já mostra.
 */
export async function GET(req: Request, { params }: { params: Promise<{ peca: string }> }) {
  const { peca } = await params;
  if (!ehPeca(peca)) return new NextResponse(null, { status: 404 });
  const v = new URL(req.url).searchParams.get('v');
  const responder = (corpo: BodyInit, tipo: string, versao: string) =>
    new NextResponse(corpo, {
      headers: {
        'content-type': tipo,
        'cache-control': v === versao ? SEMPRE : UM_MINUTO,
      },
    });
  const imagem = await imagemDaMarca(peca);
  if (imagem) return responder(imagem.png, 'image/png', imagem.versao);
  if (peca === 'logotipo') return new NextResponse(null, { status: 404, headers: { 'cache-control': UM_MINUTO } });
  const { marca } = await ajustesDoSite();
  return responder(simboloDaCentral(paletaDa(marca)), 'image/svg+xml', marca.destaque.slice(1));
}
