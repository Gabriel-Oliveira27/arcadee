import 'server-only';
import { eq, inArray, sql } from 'drizzle-orm';
import { PECAS, type Imagem, type Marca, type Peca } from '@/domain/marca';
import { lerSite, SITE_PADRAO, type Site } from '@/domain/site';
import { db, schema } from './db';

/** Toda página lê os ajustes; guardar por alguns segundos evita uma ida ao banco em cada uma. */
const VALE_MS = 5_000;
/** As imagens da marca moram na mesma tabela, uma por linha, e são grandes: aqui só se lê o que é ajuste. */
const CHAVES = Object.keys(SITE_PADRAO);
const linhaDaPeca = (peca: Peca) => `marca:${peca}`;
const guardado = globalThis as typeof globalThis & { __siteLido?: { site: Site; ate: number } };

export async function ajustesDoSite(): Promise<Site> {
  const lido = guardado.__siteLido;
  if (lido && lido.ate > Date.now()) return lido.site;
  try {
    const linhas = await db.select({ chave: schema.ajustes.chave, valor: schema.ajustes.valor }).from(schema.ajustes).where(inArray(schema.ajustes.chave, CHAVES));
    const site = lerSite(Object.fromEntries(linhas.map((l) => [l.chave, l.valor])));
    guardado.__siteLido = { site, ate: Date.now() + VALE_MS };
    return site;
  } catch (e) {
    // O clima do site não pode derrubar uma página: fica o último conhecido, ou o padrão.
    console.error('Não deu para ler os ajustes do site:', e instanceof Error ? e.message : e);
    return lido?.site ?? lerSite({});
  }
}

export const mudarSite = (mudanca: Partial<Site>) => gravar(Object.entries(mudanca).map(([chave, valor]) => ({ chave, valor })));

/** Uma ida só ao banco: ou grava tudo, ou nada. */
async function gravar(linhas: { chave: string; valor: unknown }[]) {
  if (linhas.length)
    await db
      .insert(schema.ajustes)
      .values(linhas)
      .onConflictDoUpdate({ target: schema.ajustes.chave, set: { valor: sql`excluded.valor`, mudadoEm: sql`now()` } });
  guardado.__siteLido = undefined;
}

/** O que fica guardado de uma imagem da marca: o PNG em base64. */
type ImagemGuardada = Imagem & { dados: string };

/** Uma imagem da marca, ou nulo quando vale o desenho da central. */
export async function imagemDaMarca(peca: Peca): Promise<{ versao: string; png: Buffer<ArrayBuffer> } | null> {
  const [linha] = await db
    .select({ valor: schema.ajustes.valor })
    .from(schema.ajustes)
    .where(eq(schema.ajustes.chave, linhaDaPeca(peca)));
  const { versao, dados } = (linha?.valor ?? {}) as Partial<ImagemGuardada>;
  return versao && dados ? { versao, png: Buffer.from(dados, 'base64') } : null;
}

/**
 * Troca a marca do site. Em `novas`, só as imagens que mudaram: nula, volta o desenho da central. As outras continuam como
 * estão, e por isso quem diz quais existem é o servidor, e não a tela.
 */
export async function mudarMarca(marca: Omit<Marca, 'imagens'>, novas: Partial<Record<Peca, (Omit<Imagem, 'versao'> & { png: Buffer }) | null>>) {
  const [linha] = await db.select({ valor: schema.ajustes.valor }).from(schema.ajustes).where(eq(schema.ajustes.chave, 'marca'));
  const imagens = { ...lerSite({ marca: linha?.valor }).marca.imagens };
  const linhas: { chave: string; valor: unknown }[] = [];
  for (const peca of PECAS) {
    const nova = novas[peca];
    if (nova === undefined) continue;
    delete imagens[peca];
    if (nova) {
      const { png, ...medidas } = nova;
      imagens[peca] = { versao: crypto.randomUUID().slice(0, 8), ...medidas };
      linhas.push({ chave: linhaDaPeca(peca), valor: { ...imagens[peca], dados: png.toString('base64') } satisfies ImagemGuardada });
    } else linhas.push({ chave: linhaDaPeca(peca), valor: {} });
  }
  await gravar([{ chave: 'marca', valor: { ...marca, imagens } satisfies Marca }, ...linhas]);
}
