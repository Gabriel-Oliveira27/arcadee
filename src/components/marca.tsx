'use client';

import Link from 'next/link';
import { emDuasLinhas, enderecoDaPeca } from '@/domain/marca';
import { useMarca } from './marca-do-site';

type PropsSimbolo = {
  className?: string;
  style?: React.CSSProperties;
  /** Ao lado do nome, direto sobre a cor principal: tem a altura da letra, e um símbolo escuro ganha a plaquinha branca atrás. */
  noPalco?: boolean;
};

/**
 * O símbolo da empresa, ou o da central enquanto não há um. Cada lugar dá a altura ou a largura; a proporção vai em --razao,
 * para o CSS que precisa encaixar um símbolo comprido e um quadrado no mesmo espaço.
 */
export function Simbolo({ className = '', style, noPalco = false }: PropsSimbolo) {
  const marca = useMarca();
  const { largura, altura, redondo } = marca.imagens.simbolo ?? { largura: 64, altura: 64 };
  return (
    // eslint-disable-next-line @next/next/no-img-element -- imagem pequena e repetida (costas das cartas): sem otimizador.
    <img
      src={enderecoDaPeca(marca, 'simbolo')}
      alt=""
      width={largura}
      height={altura}
      draggable={false}
      data-redondo={redondo}
      data-placa={marca.placa}
      className={`flex-none ${noPalco ? 'simbolo-no-palco' : ''} ${className}`}
      style={{ '--razao': +(largura / altura).toFixed(3), ...style } as React.CSSProperties}
    />
  );
}

/** O símbolo dentro de um desenho em SVG, centrado no espaço dado. */
export function SimboloNoSvg(espaco: { x: number; y: number; width: number; height: number }) {
  return <image href={enderecoDaPeca(useMarca(), 'simbolo')} {...espaco} />;
}

/** O logotipo inteiro, na placa branca que ele pede sobre fundo escuro. Sem um logotipo nos ajustes, não aparece nada. */
export function Logotipo({ className = '' }: { className?: string }) {
  const marca = useMarca();
  const logo = marca.imagens.logotipo;
  if (!logo) return null;
  return (
    <span className={`inline-block rounded-[10px] bg-white px-3 py-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- mesma imagem pequena em todo lugar: sem otimizador. */}
      <img src={enderecoDaPeca(marca, 'logotipo')} alt={marca.empresa || marca.nome} width={logo.largura} height={logo.altura} className="h-auto max-h-[1.75em] w-auto max-w-full" />
    </span>
  );
}

/** A assinatura da empresa no pé de uma janela, depois de um traço. Sem logotipo, nem o traço. */
export function Assinatura() {
  return useMarca().imagens.logotipo ? (
    <p className="mt-4 border-t-2 border-principal-claro pt-3 text-center">
      <Logotipo className="p-0! text-base" />
    </p>
  ) : null;
}

/** O logotipo no pé das páginas claras. */
export function Rodape() {
  return useMarca().imagens.logotipo ? (
    <footer className="mt-auto flex items-center gap-5 pt-12">
      <span aria-hidden className="h-0.5 flex-1 rounded-full bg-principal-claro" />
      <Logotipo className="p-0! text-xl" />
      <span aria-hidden className="h-0.5 flex-1 rounded-full bg-principal-claro" />
    </footer>
  ) : null;
}

/** A letra do nome em bloco foi medida para linhas de até tantas letras. Um nome mais comprido encolhe. */
const LETRAS_POR_LINHA = 10;
/** O nome do site em até duas linhas, para as telas de entrada. A letra é a de quem chama, ou menor. */
export function NomeEmBloco() {
  const [primeira, segunda] = emDuasLinhas(useMarca().nome);
  const maior = Math.max(primeira.length, segunda?.length ?? 0);
  return (
    <span className="block" style={{ fontSize: `${Math.min(1, LETRAS_POR_LINHA / maior).toFixed(3)}em` }}>
      {primeira}
      {segunda && (
        <>
          {/* O espaço fica também antes da quebra: sem ele, leitores de tela juntam as palavras. */} <br />
          {segunda}
        </>
      )}
    </span>
  );
}

type Props = {
  /** Altura do símbolo, em px da raiz de 16 (cresce junto com a letra nos monitores grandes). */
  altura?: number;
  link?: boolean;
  /** Para onde a marca leva. */
  inicio?: string;
  /** 'linha': para barras. 'bloco': maior, para telas de entrada (um nome de duas palavras quebra em duas linhas). */
  forma?: 'linha' | 'bloco';
  /** Some com o nome nas telas estreitas, onde a barra é curta. */
  nomeCurto?: boolean;
};

/** A marca do site: o símbolo da empresa e o nome da central. */
export function Marca({ altura = 24, link = true, inicio = '/', forma = 'linha', nomeCurto = false }: Props) {
  const { nome, empresa } = useMarca();
  const conteudo = (
    <>
      <Simbolo noPalco />
      <span
        className={`font-black tracking-[-0.015em] whitespace-nowrap ${forma === 'bloco' ? 'text-left' : `truncate pb-[0.1em] ${nomeCurto ? 'max-md:sr-only' : 'max-[22rem]:sr-only'}`}`}
        style={{ fontSize: forma === 'bloco' ? '0.47em' : '0.8em', lineHeight: forma === 'bloco' ? 1.06 : 1.1 }}
      >
        {forma === 'bloco' ? <NomeEmBloco /> : nome}
      </span>
    </>
  );
  // Na barra, um nome comprido é cortado antes de empurrar os botões para fora.
  const classe = `inline-flex items-center ${forma === 'bloco' ? 'flex-none' : 'min-w-0'}`;
  const alto = `${altura / 16}rem`;
  // Em bloco, encolhe nos celulares estreitos: um símbolo comprido e um nome comprido ainda cabem lado a lado.
  const style = forma === 'bloco' ? { fontSize: `min(${alto}, ${(altura * 0.26).toFixed(1)}vw)`, gap: '0.24em' } : { fontSize: alto, gap: '0.38em' };
  return link ? (
    <Link href={inicio} aria-label={`${empresa ? `${empresa}, ` : ''}${nome}: ir para o início`} className={classe} style={style}>
      {conteudo}
    </Link>
  ) : (
    <span className={classe} style={style}>
      {conteudo}
    </span>
  );
}
