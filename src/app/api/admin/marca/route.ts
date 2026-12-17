import { NextResponse } from 'next/server';
import { ehHex } from '@/domain/cores';
import { lerMarca, PECAS, type Peca } from '@/domain/marca';
import { limparNome } from '@/domain/nome';
import { usuarioDaApi } from '@/server/sessao';
import { mudarMarca } from '@/server/site';

export const dynamic = 'force-dynamic';

const MAIOR_PNG = 400_000;
const MAIOR_LADO = 1024;
const ASSINATURA = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Só PNG, e as medidas são as do arquivo, e não as que a tela diz. Nulo: não serve. */
function lerPng(previa: unknown) {
  const dados = typeof previa === 'string' && previa.length < MAIOR_PNG * 1.4 ? /^data:image\/png;base64,([A-Za-z0-9+/]+=*)$/.exec(previa)?.[1] : null;
  if (!dados) return null;
  const png = Buffer.from(dados, 'base64');
  if (png.length < 33 || png.length > MAIOR_PNG || !png.subarray(0, 8).equals(ASSINATURA) || png.toString('latin1', 12, 16) !== 'IHDR') return null;
  const [largura, altura] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  return largura > 0 && altura > 0 && largura <= MAIOR_LADO && altura <= MAIOR_LADO ? { png, largura, altura } : null;
}

/**
 * PUT /api/admin/marca { nome, empresa, principal, destaque, placa, imagens? }: troca a marca do site. Em `imagens` vão só as
 * que mudaram, cada uma como { previa: 'data:image/png;base64,…', redondo? }; nula, volta o desenho da central.
 */
export async function PUT(req: Request) {
  const eu = await usuarioDaApi('admin');
  if (eu instanceof NextResponse) return eu;
  const corpo = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const recusar = (erro: string) => NextResponse.json({ erro }, { status: 400 });
  if (!corpo || typeof corpo !== 'object') return recusar('Nada para mudar.');
  if (!limparNome(corpo.nome)) return recusar('Escreva o nome do site.');
  if (!ehHex(corpo.principal) || !ehHex(corpo.destaque)) return recusar('Escolha as duas cores.');

  const pedidas = (corpo.imagens && typeof corpo.imagens === 'object' ? corpo.imagens : {}) as Partial<Record<Peca, { previa?: unknown; redondo?: unknown } | null>>;
  const novas: Parameters<typeof mudarMarca>[1] = {};
  for (const peca of PECAS) {
    const pedida = pedidas[peca];
    if (pedida === undefined) continue;
    const lida = pedida && lerPng(pedida.previa);
    if (pedida && !lida) return recusar('Uma das imagens não serviu. Escolha o arquivo de novo.');
    novas[peca] = lida && { ...lida, ...(peca === 'simbolo' && pedida?.redondo === true && { redondo: true as const }) };
  }
  const { nome, empresa, principal, destaque, placa } = lerMarca(corpo);
  await mudarMarca({ nome, empresa, principal, destaque, placa }, novas);
  return NextResponse.json({ ok: true });
}
