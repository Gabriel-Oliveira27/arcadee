'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bola } from '@/components/bola';
import { Cartela } from '@/components/cartela';
import { Icone } from '@/components/icones';
import { type Centro, letraDo } from '@/domain/bingo';
import { disputando, listar, NOME_PREMIO, nomesDosPremios } from '@/domain/premios';
import type { EstadoEvento } from '@/server/eventos';

type Jogador = EstadoEvento['jogadores'][number];

type Props = {
  jogador: Jogador;
  /** Como a pessoa aparece na central: o nome, ou só o número da cartela. */
  nome: string;
  bolas: { numero: number; ordem: number }[];
  total: number;
  centro: Centro;
  posicao: number;
  aoFechar: () => void;
  /** Como aparecem as outras cartelas que parecem do mesmo celular. */
  outrasDoCelular: string[];
  /** Sem internet: deixa o celular desta cartela pegar mais uma. Devolve a mensagem de erro, ou null. */
  aoLiberar: () => Promise<string | null>;
  /** Remove a cartela; devolve a mensagem de erro, ou null. */
  aoRemover: () => Promise<string | null>;
  /** Só durante a revisão: marca pela pessoa os números que já saíram. Devolve a mensagem de erro, ou null. */
  aoMarcar?: () => Promise<string | null>;
};

/**
 * Conferência de uma cartela: o carimbo mostra o que a pessoa marcou no celular, o contorno mostra o que saiu
 * e ela não marcou, o número pequeno é a ordem da bola e a borda dourada é o que fechou o maior prêmio que ela levou.
 */
export function Conferencia({ jogador: j, nome, bolas, total, centro, posicao, aoFechar, aoRemover, aoMarcar, outrasDoCelular, aoLiberar }: Props) {
  const ordens = useMemo(() => new Map(bolas.map((b) => [b.numero, b.ordem])), [bolas]);
  const naCartela = useMemo(() => new Set(j.numeros.filter((n) => n && ordens.has(n))), [j.numeros, ordens]);
  const marcados = useMemo(() => new Set(j.marcados.filter((n) => naCartela.has(n))), [j.marcados, naCartela]);
  // O prêmio maior que ela levou: é o que aparece contornado.
  const maior = j.vitorias.at(-1);
  const destaque = useMemo(() => new Set(maior?.grupo), [maior]);
  const bolaDe = (ordem: number) => bolas.find((b) => b.ordem === ordem);
  const decisiva = maior ? bolaDe(maior.bola) : null;
  const decisivas = new Set(j.vitorias.map((v) => bolaDe(v.bola)?.numero));
  const [removendo, setRemovendo] = useState<'nao' | 'perguntando' | 'indo'>('nao');
  const [erro, setErro] = useState<string | null>(null);
  const [marcando, setMarcando] = useState(false);
  const [erroAoMarcar, setErroAoMarcar] = useState<string | null>(null);
  const [liberando, setLiberando] = useState(false);
  const [erroAoLiberar, setErroAoLiberar] = useState<string | null>(null);
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;
  const botaoFechar = useRef<HTMLButtonElement>(null);

  // Foco no "Fechar" ao abrir, Esc fecha, e o foco volta para quem abriu.
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    botaoFechar.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && fechar.current();
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('keydown', esc);
      antes?.focus?.();
    };
  }, []);

  const fatos: [string, string][] = j.vitorias.map((v) => {
    const bola = bolaDe(v.bola);
    return [NOME_PREMIO[v.premio], `Fechou na ${v.bola}ª bola${bola ? `, com o ${letraDo(bola.numero, total)}-${bola.numero}` : ''}`];
  });
  if (j.fora) fatos.push(['Próximos prêmios', 'Não disputa: cada pessoa leva um só']);
  if (disputando(j))
    fatos.push(
      [j.vitorias.length ? 'Próximo prêmio' : 'Mais perto de', NOME_PREMIO[j.alvo]],
      ['Falta', j.faltam === 1 ? `1 número: o ${j.numerosFaltando[0]}` : `${j.faltam} números: ${j.numerosFaltando.join(', ')}`],
    );
  fatos.push(['Posição no placar', `${posicao}º`]);
  if (outrasDoCelular.length) fatos.push([j.liberavel ? 'Mesmo celular' : 'Talvez o mesmo celular', `Que ${listar(outrasDoCelular)}`]);
  fatos.push([
    'Marcou no celular',
    `${marcados.size} de ${naCartela.size} números que saíram${naCartela.size > 0 && marcados.size === naCartela.size ? ', sem esquecer nenhum' : ''}`,
  ]);

  async function remover() {
    setRemovendo('indo');
    const e = await aoRemover();
    if (e) {
      setErro(e);
      setRemovendo('perguntando');
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-tinta/50 p-4 sm:p-8" onClick={aoFechar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-conferencia"
        className="surgir mx-auto grid max-w-5xl gap-8 rounded-[24px] bg-white p-5 sm:p-8 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <Cartela
            numeros={j.numeros}
            centro={centro}
            marcados={marcados}
            sorteados={naCartela}
            ordens={ordens}
            destaque={maior ? destaque : undefined}
          />
          <p className="mt-3 text-sm text-tinta/75">
            Carimbo: marcou no celular. Contorno: saiu e não marcou. O número pequeno é a ordem da bola.
            {maior && ` A borda dourada marca ${nomesDosPremios([maior.premio])}.`}
          </p>
        </div>

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p
                className={`inline-block rounded-full px-3 py-1 text-sm font-extrabold ${
                  maior ? 'bg-destaque text-sobre-destaque' : 'bg-principal-claro text-principal'
                }`}
              >
                {maior
                  ? `Ganhou prêmio${disputando(j) ? ', e continua jogando' : ''}`
                  : j.acabou
                    ? 'Não ganhou nesta rodada'
                    : j.fora
                      ? 'Já ganhou em outra rodada'
                      : 'Ainda jogando'}
              </p>
              <h2 id="titulo-conferencia" className="mt-2 text-3xl font-extrabold text-principal">
                {nome}
              </h2>
            </div>
            <button ref={botaoFechar} type="button" className="botao botao-destaque-claro px-3 py-2 text-sm" onClick={aoFechar}>
              Fechar
            </button>
          </div>

          <dl className="mt-5 divide-y-2 divide-principal-claro border-y-2 border-principal-claro">
            {fatos.map(([rotulo, valor]) => (
              <div key={rotulo} className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                <dt className="text-sm font-semibold text-tinta/75">{rotulo}</dt>
                <dd className="leading-snug font-bold text-principal">{valor}</dd>
              </div>
            ))}
          </dl>

          {aoMarcar && marcados.size < naCartela.size && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={marcando}
                className="botao botao-principal px-4 py-2.5 text-sm"
                onClick={async () => {
                  setMarcando(true);
                  setErroAoMarcar(await aoMarcar());
                  setMarcando(false);
                }}
              >
                <Icone nome="check" className="size-4.5" />
                {marcando ? 'Marcando…' : `Marcar por ela ${naCartela.size - marcados.size === 1 ? 'o número que falta' : `os ${naCartela.size - marcados.size} que faltam`}`}
              </button>
              {erroAoMarcar && (
                <p role="alert" className="text-sm font-semibold text-erro">
                  {erroAoMarcar}
                </p>
              )}
            </div>
          )}

          {j.liberavel && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={liberando}
                className="botao botao-claro px-4 py-2.5 text-sm"
                onClick={async () => {
                  setLiberando(true);
                  setErroAoLiberar(await aoLiberar());
                  setLiberando(false);
                }}
              >
                <Icone nome="cartela" className="size-4.5" />
                {liberando ? 'Liberando…' : 'Liberar mais uma neste celular'}
              </button>
              {j.livres > 0 && !erroAoLiberar && (
                <p role="status" className="text-sm font-semibold text-principal">
                  O celular pode pegar {j.livres === 1 ? 'mais uma' : `mais ${j.livres}`}.
                </p>
              )}
              {erroAoLiberar && (
                <p role="alert" className="text-sm font-semibold text-erro">
                  {erroAoLiberar}
                </p>
              )}
            </div>
          )}

          <h3 className="mt-7 text-lg font-extrabold text-principal">O sorteio, bola a bola</h3>
          <p className="text-sm text-tinta/75">Pintados, os números desta cartela.</p>
          <ol className="mt-3 flex flex-wrap gap-1.5">
            {bolas.map((b) => {
              const dela = naCartela.has(b.numero);
              const eDecisiva = decisivas.has(b.numero);
              return (
                <li
                  key={b.numero}
                  title={`${b.ordem}ª bola`}
                  className={`grid h-9 min-w-9 place-items-center rounded-[10px] px-1 text-sm font-black tabular-nums ${
                    dela ? 'bg-destaque text-sobre-destaque' : 'bg-destaque-claro text-principal/75'
                  } ${eDecisiva ? 'outline-[3px] outline-offset-1 outline-ouro outline-solid' : ''}`}
                >
                  <span className="sr-only">{b.ordem}ª bola: </span>
                  {b.numero}
                </li>
              );
            })}
          </ol>
          {decisiva && maior && (
            <div className="mt-5 flex items-center gap-3">
              <Bola numero={decisiva.numero} total={total} tamanho="3.4rem" />
              <p className="text-sm">
                A <b>{decisiva.ordem}ª bola</b> fechou {nomesDosPremios([maior.premio])}.
              </p>
            </div>
          )}

          <div className="mt-8">
            {removendo === 'nao' ? (
              <button
                type="button"
                className="text-sm font-bold text-erro underline-offset-4 hover:underline"
                onClick={() => setRemovendo('perguntando')}
              >
                Remover esta cartela
              </button>
            ) : (
              <div className="superficie p-4" role="group" aria-label="Confirmar remoção">
                <p className="text-sm font-semibold">
                  Esta cartela sai do placar e o celular da pessoa volta para a tela de pegar cartela.
                </p>
                {erro && (
                  <p role="alert" className="mt-2 text-sm font-semibold text-erro">
                    {erro}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    autoFocus
                    disabled={removendo === 'indo'}
                    className="botao botao-destaque px-4 py-2 text-sm"
                    onClick={remover}
                  >
                    {removendo === 'indo' ? 'Removendo…' : 'Remover cartela'}
                  </button>
                  <button type="button" className="botao botao-destaque-claro px-4 py-2 text-sm" onClick={() => setRemovendo('nao')}>
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
