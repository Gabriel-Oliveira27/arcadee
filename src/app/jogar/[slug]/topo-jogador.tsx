'use client';

import { useEffect, useState } from 'react';
import { Icone } from '@/components/icones';
import { ESPERA_REVISAR_MS } from '@/domain/revisao';

/*
 * O topo da cartela no celular, no lugar do "Bingo" grande das outras telas: uma barra fina durante o jogo, que na revisão
 * vira o aviso de como a cartela está.
 */

function Engrenagem({ aoAjustar }: { aoAjustar: () => void }) {
  return (
    <button type="button" className="topo-ajustes" aria-label="Marcação automática" title="Marcação automática" onClick={aoAjustar}>
      <Icone nome="engrenagem" className="size-6" />
    </button>
  );
}

/** Durante o jogo. O número é o que quem organiza vê na central. */
export function TopoDoJogo({ codigo, aoAjustar }: { codigo: number; aoAjustar: () => void }) {
  return (
    <div className="topo-jogador sobre-cor flex items-center bg-destaque text-sobre-destaque">
      <p className="text-2xl leading-none font-black tracking-tight">Bingo</p>
      <p className="so-natal ml-2 text-xs font-bold tracking-widest">de natal</p>
      <p className="ml-auto text-sm font-bold">Cartela {codigo}</p>
      <Engrenagem aoAjustar={aoAjustar} />
    </div>
  );
}

type PropsRevisao = {
  /** Quantos números da cartela já saíram. */
  sairam: number;
  /** Quantos deles falta marcar. */
  faltam: number;
  /** Só os que faltam estão acesos na cartela. */
  emFoco: boolean;
  /** Precisa ser sempre a mesma função (um setState): o topo apaga o foco quando sai da tela. */
  aoFocar: (ligar: boolean) => void;
  aoAjustar: () => void;
};

/**
 * Enquanto o telão está em revisão: verde para quem está em dia, dourado para quem ficou para trás. Quem passa um tempo sem
 * marcar nada ganha o botão que acende só o que falta. Uma revisão nova é outro topo (use `key`): o tempo recomeça.
 */
export function TopoDaRevisao({ sairam, faltam, emFoco, aoFocar, aoAjustar }: PropsRevisao) {
  const [demorou, setDemorou] = useState(false);
  // Recomeça a cada número marcado. Depois que o botão apareceu ele fica, para não sumir debaixo do dedo.
  useEffect(() => {
    if (!faltam || demorou) return;
    const t = setTimeout(() => setDemorou(true), ESPERA_REVISAR_MS);
    return () => clearTimeout(t);
  }, [faltam, demorou]);
  // Marcou o último ou a revisão acabou: a cartela volta a aparecer inteira.
  useEffect(() => {
    if (!faltam) aoFocar(false);
  }, [faltam, aoFocar]);
  useEffect(() => () => aoFocar(false), [aoFocar]);

  const emDia = faltam === 0;
  const [titulo, texto] = !emDia
    ? [
        faltam === 1 ? 'Falta 1 número' : `Faltam ${faltam} números`,
        emFoco ? (faltam === 1 ? 'Toque no que está aceso.' : 'Toque nos que estão acesos.') : 'Revisão: confira a cartela.',
      ]
    : sairam > 0
      ? ['Tudo marcado', 'Sua cartela está em dia.']
      : ['Nada para marcar', 'Nenhum número seu saiu ainda.'];

  return (
    <div className={`topo-jogador ${emDia ? 'sobre-cor bg-[#17804a] text-white' : 'bg-ouro text-tinta'}`}>
      <div className="flex items-center gap-3">
        <span className={`grid size-10 flex-none place-items-center rounded-full text-lg font-black tabular-nums ${emDia ? 'bg-white text-[#17804a]' : 'bg-principal text-white'}`} aria-hidden>
          {emDia ? <Icone nome="check" className="size-6" /> : faltam}
        </span>
        <div role="status" className="min-w-0 flex-1">
          <p className="text-lg leading-tight font-extrabold">{titulo}</p>
          <p className="text-sm leading-snug font-semibold">{texto}</p>
        </div>
        <Engrenagem aoAjustar={aoAjustar} />
      </div>
      {!emDia && demorou && (
        <button type="button" className={`botao mt-1.5 mb-1.5 w-[calc(100%-0.5rem)] py-2.5 ${emFoco ? 'botao-branco' : 'botao-principal'}`} onClick={() => aoFocar(!emFoco)}>
          {emFoco ? 'Ver a cartela inteira' : 'Revisar minha cartela'}
        </button>
      )}
    </div>
  );
}

/** Em cima da cartela, a lâmpada: quem já passou por mais de uma revisão pode deixar a cartela marcar sozinha. */
export function SugestaoAutomatica({ ligando, erro, aoLigar }: { ligando: boolean; erro: string | null; aoLigar: () => void }) {
  return (
    <div className="superficie surgir px-3.5 py-3">
      <div className="flex items-center gap-3">
        <span className="lampada grid size-10 flex-none place-items-center rounded-full bg-ouro text-tinta">
          <Icone nome="dica" className="size-6" />
        </span>
        <p className="min-w-0 flex-1 text-sm leading-snug">
          <b className="block font-extrabold text-principal">Sugestão</b>A cartela pode marcar sozinha.
        </p>
        <button type="button" className="botao botao-principal px-4 py-2 text-sm" aria-label="Ligar a marcação automática" disabled={ligando} onClick={aoLigar}>
          {ligando ? 'Ligando…' : 'Ligar'}
        </button>
      </div>
      {erro && (
        <p role="alert" className="mt-2 text-sm font-bold text-erro">
          {erro}
        </p>
      )}
    </div>
  );
}
