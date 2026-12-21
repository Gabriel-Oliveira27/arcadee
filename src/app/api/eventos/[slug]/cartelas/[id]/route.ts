import { NextResponse } from 'next/server';
import { buscarEvento, liberarMaisUma, removerCartela } from '@/server/eventos';
import { usuarioDaApi } from '@/server/sessao';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string; id: string }> };

/** POST /api/eventos/:slug/cartelas/:id { acao: 'liberar' }: o celular desta cartela pode pegar mais uma. */
export async function POST(req: Request, { params }: Params) {
  const u = await usuarioDaApi('organizador');
  if (u instanceof NextResponse) return u;
  const { acao } = (await req.json().catch(() => ({}))) as { acao?: unknown };
  if (acao !== 'liberar') return NextResponse.json({ erro: 'Pedido inválido.' }, { status: 400 });
  const { slug, id } = await params;
  const evento = await buscarEvento(slug);
  if (!evento) return NextResponse.json({ erro: 'Evento não encontrado.' }, { status: 404 });
  return (await liberarMaisUma(evento, id, u))
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ erro: 'Cartela não encontrada.' }, { status: 404 });
}

/** DELETE /api/eventos/:slug/cartelas/:id: tira uma cartela do evento. */
export async function DELETE(_req: Request, { params }: Params) {
  const u = await usuarioDaApi('organizador');
  if (u instanceof NextResponse) return u;
  const { slug, id } = await params;
  const evento = await buscarEvento(slug);
  if (!evento) return NextResponse.json({ erro: 'Evento não encontrado.' }, { status: 404 });
  return (await removerCartela(evento, id, u))
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ erro: 'Cartela não encontrada.' }, { status: 404 });
}
