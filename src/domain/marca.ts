import { comoNoModelo, contraste, distancia, ehHex, escurecerAte, paraHex, paraOklch } from './cores';
import { limparNome } from './nome';

/**
 * A marca da empresa que usa a central: o nome, o símbolo, o logotipo e as cores. Nada dela fica no código: está nos ajustes do
 * site (bingo_ajustes), e se muda em Administrar, Marca.
 */

/** As imagens da marca. O ícone da aba é tirado do símbolo na hora de enviar. */
export const PECAS = ['simbolo', 'logotipo', 'icone'] as const;
export type Peca = (typeof PECAS)[number];
export const ehPeca = (x: unknown): x is Peca => PECAS.some((p) => p === x);

/** Onde está uma imagem. `versao` muda quando ela é trocada: o endereço novo não esbarra no que o navegador guardou. */
export type Imagem = {
  versao: string;
  largura: number;
  altura: number;
  /** Só no símbolo: é redondo ou oval, e a plaquinha que vai atrás dele acompanha. */
  redondo?: true;
  /** Só na prévia de quem está escolhendo: a imagem que ainda não foi salva, dentro do próprio endereço (data:). */
  previa?: string;
};

export type Marca = {
  /** O nome do site, na barra, nas abas do navegador e na abertura. */
  nome: string;
  /** Quem está por trás. Lido em voz alta no lugar do logotipo. Pode ficar vazio. */
  empresa: string;
  /** O palco: barra, mesas e fundos dos jogos. Sempre escura, porque o que vai em cima é branco. */
  principal: string;
  /** O acento: o botão principal, o topo da cartela, a borda da mesa. */
  destaque: string;
  /** Sobre a cor principal, o símbolo vai numa plaquinha branca. Para símbolo escuro, que sumiria. */
  placa: boolean;
  /** Vazias, valem os desenhos da central, nas cores escolhidas. */
  imagens: Partial<Record<Peca, Imagem>>;
};

export const NOME_PADRAO = 'Central de Jogos';
export const MARCA_PADRAO: Marca = { nome: NOME_PADRAO, empresa: '', principal: '#12493a', destaque: '#cf430c', placa: false, imagens: {} };
export const MAIOR_NOME = 28;
export const MAIOR_EMPRESA = 60;

const lerImagem = (x: unknown): Imagem | undefined => {
  const { versao, largura, altura, redondo } = (x ?? {}) as Partial<Record<keyof Imagem, unknown>>;
  const lado = (v: unknown): v is number => typeof v === 'number' && v > 0 && v < 5000;
  return typeof versao === 'string' && /^[\w-]{4,40}$/.test(versao) && lado(largura) && lado(altura) ? { versao, largura, altura, ...(redondo === true && { redondo }) } : undefined;
};

/** Confere uma marca vinda do banco ou da tela. O que não serve vira o da central. */
export function lerMarca(bruta: unknown): Marca {
  const x = (bruta && typeof bruta === 'object' ? bruta : {}) as Partial<Record<keyof Marca, unknown>>;
  const imagens = (x.imagens && typeof x.imagens === 'object' ? x.imagens : {}) as Partial<Record<Peca, unknown>>;
  const cor = (qual: 'principal' | 'destaque') => (ehHex(x[qual]) ? x[qual].toLowerCase() : MARCA_PADRAO[qual]);
  return {
    nome: limparNome(x.nome).slice(0, MAIOR_NOME).trim() || MARCA_PADRAO.nome,
    empresa: limparNome(x.empresa).slice(0, MAIOR_EMPRESA).trim(),
    principal: cor('principal'),
    destaque: cor('destaque'),
    placa: x.placa === true,
    imagens: Object.fromEntries(
      PECAS.flatMap((p) => {
        const imagem = lerImagem(imagens[p]);
        return imagem ? [[p, imagem]] : [];
      }),
    ),
  };
}

/** Onde o navegador busca uma imagem da marca (src/app/marca/[peca]/route.ts). O desenho da central muda com a cor. */
export const enderecoDaPeca = (marca: Pick<Marca, 'imagens' | 'destaque'>, peca: Peca) => marca.imagens[peca]?.previa ?? `/marca/${peca}?v=${marca.imagens[peca]?.versao ?? marca.destaque.slice(1)}`;

/** O nome para quando ele vai grande, partido onde as duas linhas ficam mais parecidas. Uma palavra só, uma linha só. */
export function emDuasLinhas(nome: string): string[] {
  const palavras = nome.split(' ');
  const cortes = palavras.slice(1).map((_, i) => [palavras.slice(0, i + 1).join(' '), palavras.slice(i + 1).join(' ')]);
  const maior = (linhas: string[]) => Math.max(...linhas.map((l) => l.length));
  return cortes.reduce((melhor, c) => (maior(c) < maior(melhor) ? c : melhor), [nome]);
}

/* ─────────────── As cores ─────────────── */

/**
 * A central foi desenhada com estes tons, na mão. Cada um vale pela relação com a cor de que sai: para outra marca, é ela que se
 * repete (comoNoModelo).
 */
const MODELO = {
  principal: {
    base: '#312783',
    tons: {
      tinta: '#1f1960',
      'principal-claro': '#ecebf6',
      'principal-suave': '#dddbf0',
      'principal-apagado': '#cfcbe6',
      'principal-lilas': '#a9a1d8',
      'principal-borda': '#8a84c0',
      'principal-vivo': '#5e52d6',
      'principal-medio': '#4b40bd',
      'principal-mesa': '#382d95',
      'principal-escuro': '#2a2172',
      'principal-fundo': '#231b63',
      'principal-abismo': '#17114f',
      noite: '#0a0632',
    },
  },
  destaque: {
    base: '#e30613',
    tons: {
      'destaque-forte': '#c20510',
      'destaque-escuro': '#b0040e',
      'destaque-fundo': '#7d020a',
      'destaque-claro': '#fdecec',
      'destaque-borda': '#f6d2d4',
    },
  },
} as const;

export type Tom = 'principal' | 'destaque' | keyof typeof MODELO.principal.tons | keyof typeof MODELO.destaque.tons | 'sobre-destaque' | 'destaque-texto';
export type Paleta = Record<Tom, string>;

const BRANCO = '#ffffff';
/** O texto branco sobre a cor principal tem de ser lido em letra pequena, e até meio transparente. */
const CONTRASTE_DO_PALCO = 5.5;
/** Mais escura que isto, os fundos rebaixados e a sombra somem dentro dela. */
const PALCO_MAIS_ESCURO = 0.235;

/** A cor principal como vai para a tela: escurecida se o branco não aparecer nela, e nunca preta de todo. */
export function corDoPalco(cor: string) {
  const escura = escurecerAte(cor, BRANCO, CONTRASTE_DO_PALCO);
  const { l, c, h } = paraOklch(escura);
  return l < PALCO_MAIS_ESCURO ? paraHex({ l: PALCO_MAIS_ESCURO, c, h }) : escura;
}

/** Todos os tons do site, a partir das duas cores da marca. */
export function paletaDa({ principal, destaque }: Pick<Marca, 'principal' | 'destaque'>): Paleta {
  const palco = corDoPalco(principal);
  const tons = (base: string, { base: modelo, tons }: { base: string; tons: Record<string, string> }) => Object.fromEntries(Object.entries(tons).map(([nome, tom]) => [nome, comoNoModelo(base, modelo, tom)]));
  const p = { principal: palco, destaque, ...tons(palco, MODELO.principal), ...tons(destaque, MODELO.destaque) } as Paleta;
  // Sobre um acento claro, como amarelo ou laranja, o texto é escuro.
  p['sobre-destaque'] = contraste(destaque, BRANCO) >= 4 ? BRANCO : p.noite;
  p['destaque-texto'] = escurecerAte(destaque, BRANCO, 4.5);
  p['destaque-escuro'] = escurecerAte(p['destaque-escuro'], p['destaque-claro'], 4.5);
  return p;
}

/** A paleta como variáveis de CSS, para o <html> ou para uma amostra dentro da página. */
export const variaveisDa = (marca: Pick<Marca, 'principal' | 'destaque'>) => Object.fromEntries(Object.entries(paletaDa(marca)).map(([tom, cor]) => [`--color-${tom}`, cor])) as Record<`--color-${Tom}`, string>;

/** O que vale avisar a quem está escolhendo as cores. */
export function avisosDasCores({ principal, destaque }: Pick<Marca, 'principal' | 'destaque'>): string[] {
  const avisos: string[] = [];
  const palco = corDoPalco(principal);
  if (contraste(principal, BRANCO) < CONTRASTE_DO_PALCO) avisos.push('A cor principal fica um pouco mais escura no site, para o texto branco aparecer sobre ela.');
  if (distancia(palco, destaque) < 0.15) avisos.push('As duas cores são quase iguais: o botão principal vai sumir no fundo. Escolha um destaque bem diferente.');
  if (contraste(destaque, BRANCO) < 1.5) avisos.push('O destaque é quase branco e some nas páginas claras.');
  return avisos;
}

/** O que se mede do símbolo enviado para saber onde ele aparece: a parte dele que se distingue de cada fundo, de 0 a 1. */
export type Leitura = { noPalco: number; noBranco: number };
/** Um símbolo com menos que isto à vista some no fundo. */
export const PARTE_QUE_APARECE = 0.5;
/** Contraste a partir do qual uma mancha de cor se distingue do fundo. */
export const CONTRASTE_DE_MANCHA = 1.7;

/* ─────────────── Os desenhos da central ─────────────── */

/** O símbolo de quem ainda não pôs o seu: a face do cinco de um dado, que também são as cinco letras do bingo. */
export function simboloDaCentral(paleta: Pick<Paleta, 'destaque' | 'sobre-destaque'>) {
  const pinos = [[17, 17], [47, 17], [32, 32], [17, 47], [47, 47]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="15" fill="${paleta.destaque}"/><g fill="${paleta['sobre-destaque']}">${pinos}</g></svg>`;
}
