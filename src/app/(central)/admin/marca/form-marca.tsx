'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Icone } from '@/components/icones';
import { Interruptor } from '@/components/interruptor';
import { ehHex } from '@/domain/cores';
import {
  avisosDasCores,
  corDoPalco,
  enderecoDaPeca,
  MAIOR_EMPRESA,
  MAIOR_NOME,
  paletaDa,
  PARTE_QUE_APARECE,
  simboloDaCentral,
  type Marca,
  type Peca,
} from '@/domain/marca';
import { pedir, textoDoErro } from '../pedir';
import { iconeDo, prepararImagem, type ImagemNova } from './imagem';
import { coresDaMarca, leituraDe } from './pontos';
import { Previa } from './previa';

type Enviavel = Exclude<Peca, 'icone'>;
const ENVIAVEIS: readonly Enviavel[] = ['simbolo', 'logotipo'];

/** A marca do site. Ao contrário dos outros ajustes, só vale quando salva: são várias escolhas que só fazem sentido juntas. */
export function FormMarca({ salva, acabouDeSalvar }: { salva: Marca; acabouDeSalvar: boolean }) {
  const [rascunho, setRascunho] = useState(salva);
  /** As imagens trocadas agora. Nula: volta o desenho da central. */
  const [trocadas, setTrocadas] = useState<Partial<Record<Enviavel, ImagemNova | null>>>({});
  /** As que já estavam no site, lidas de novo para sugerir as cores e conferir se aparecem. */
  const [doSite, setDoSite] = useState<Partial<Record<Enviavel, ImagemNova>>>({});
  const [estado, setEstado] = useState<'parado' | 'salvando'>('parado');
  const [erro, setErro] = useState<string | null>(null);
  const [salvou, setSalvou] = useState(acabouDeSalvar);
  const erroRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // Sem isto, recarregar a página mais tarde diria de novo que salvou.
    if (acabouDeSalvar) window.history.replaceState(null, '', '/admin/marca');
  }, [acabouDeSalvar]);

  useEffect(() => {
    let vale = true;
    for (const peca of ENVIAVEIS) {
      if (!salva.imagens[peca]) continue;
      fetch(enderecoDaPeca(salva, peca))
        .then((r) => r.blob())
        .then((arquivo) => prepararImagem(arquivo, peca))
        .then((lida) => vale && setDoSite((d) => ({ ...d, [peca]: lida })))
        // Sem a leitura só faltam as sugestões: o resto da tela funciona igual.
        .catch(() => {});
    }
    return () => {
      vale = false;
    };
  }, [salva]);

  const mudar = (mudanca: Partial<Marca>) => {
    setRascunho((r) => ({ ...r, ...mudanca }));
    setSalvou(false);
  };
  const imagem = (peca: Enviavel) => (trocadas[peca] === undefined ? doSite[peca] : trocadas[peca]) ?? null;
  const simbolo = imagem('simbolo');
  const logotipo = imagem('logotipo');
  const palco = corDoPalco(rascunho.principal);
  const mudou = Object.keys(trocadas).length > 0 || (['nome', 'empresa', 'principal', 'destaque', 'placa'] as const).some((c) => rascunho[c] !== salva[c]);

  function trocar(peca: Enviavel, nova: ImagemNova | null) {
    setTrocadas((t) => {
      const outras = { ...t };
      delete outras[peca];
      // Tirar o que nunca esteve no site não é mudança nenhuma.
      return nova || salva.imagens[peca] ? { ...outras, [peca]: nova } : outras;
    });
    setErro(null);
    if (peca === 'simbolo') {
      const lida = nova && leituraDe(nova.tons, palco);
      mudar({ placa: lida ? lida.noPalco < PARTE_QUE_APARECE && lida.noBranco >= PARTE_QUE_APARECE : false });
    } else mudar({});
  }

  function desfazer() {
    setRascunho(salva);
    setTrocadas({});
    setErro(null);
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setEstado('salvando');
    setErro(null);
    try {
      const imagens: Partial<Record<Peca, { previa: string; redondo?: true } | null>> = {};
      for (const peca of ENVIAVEIS) {
        const nova = trocadas[peca];
        if (nova !== undefined) imagens[peca] = nova && { previa: nova.previa, redondo: nova.redondo };
      }
      // O ícone da aba sai do símbolo, e o fundo dele pode ser a cor principal.
      if (trocadas.simbolo !== undefined || rascunho.principal !== salva.principal) {
        if (simbolo) imagens.icone = { previa: (await iconeDo(simbolo, palco)).previa };
        else if (trocadas.simbolo === null) imagens.icone = null;
      }
      const { nome, empresa, principal, destaque, placa } = rascunho;
      await pedir('/api/admin/marca', 'PUT', { nome, empresa, principal, destaque, placa, imagens });
      // Recarrega tudo: os desenhos em canvas e o ícone da aba leem a marca uma vez só.
      window.location.assign('/admin/marca?salva=1');
    } catch (x) {
      setErro(textoDoErro(x));
      setEstado('parado');
      requestAnimationFrame(() => erroRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    }
  }

  const avisosDoSimbolo: string[] = [];
  if (simbolo) {
    const { noPalco, noBranco } = leituraDe(simbolo.tons, palco);
    if (simbolo.comFundo && !simbolo.redondo) avisosDoSimbolo.push('O símbolo tem um fundo de uma cor só, que aparece como um quadro. Um PNG ou SVG de fundo transparente fica melhor.');
    if (noBranco < PARTE_QUE_APARECE) avisosDoSimbolo.push('O símbolo é claro demais para as cartas e a cartela, que são brancas. Envie uma versão com cor.');
    else if (noPalco < PARTE_QUE_APARECE && !rascunho.placa) avisosDoSimbolo.push('O símbolo quase some sobre a cor principal. Ligue a plaquinha branca.');
  }
  const avisosDoLogotipo = logotipo && leituraDe(logotipo.tons, palco).noBranco < PARTE_QUE_APARECE ? ['O logotipo é claro demais: ele aparece sempre sobre branco. Envie uma versão com cor.'] : [];

  const daPrevia: Marca = {
    ...rascunho,
    nome: rascunho.nome.trim() || salva.nome,
    imagens: {
      ...salva.imagens,
      ...(trocadas.logotipo !== undefined && { logotipo: trocadas.logotipo ? { versao: 'nova', ...trocadas.logotipo } : undefined }),
      ...(trocadas.simbolo && { simbolo: { versao: 'nova', ...trocadas.simbolo } }),
      ...(!(trocadas.simbolo === undefined ? salva.imagens.simbolo : trocadas.simbolo) && {
        simbolo: { versao: 'central', largura: 64, altura: 64, previa: `data:image/svg+xml,${encodeURIComponent(simboloDaCentral(paletaDa(rascunho)))}` },
      }),
    },
  };
  const sugestoes = [...new Set([...(simbolo ? coresDaMarca(simbolo.tons) : []), ...(logotipo ? coresDaMarca(logotipo.tons) : [])])].slice(0, 6);

  return (
    <>
      <div role="status">
        {salvou && (
          <p className="surgir mt-4 flex w-fit items-center gap-2 rounded-[10px] bg-principal-claro px-4 py-3 font-semibold text-principal">
            <Icone nome="check" className="size-5 flex-none" />
            Marca salva. Quem está com o site aberto vê a mudança na próxima página, em alguns segundos.
          </p>
        )}
      </div>
      <div className="mt-7 grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,27rem)]">
        <form onSubmit={salvar} className="grid gap-9">
          <fieldset>
            <legend className="text-xl font-extrabold text-principal">Nome</legend>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="grid content-start gap-1.5 text-sm font-bold">
                Nome do site
                <input className="campo text-base" value={rascunho.nome} onChange={(e) => mudar({ nome: e.target.value })} maxLength={MAIOR_NOME} required autoComplete="off" />
                <span className="font-medium text-tinta/80">Na barra, nas abas do navegador, na entrada e nos convites.</span>
              </label>
              <label className="grid content-start gap-1.5 text-sm font-bold">
                Nome da empresa
                <input className="campo text-base" value={rascunho.empresa} onChange={(e) => mudar({ empresa: e.target.value })} maxLength={MAIOR_EMPRESA} autoComplete="off" placeholder="Pode ficar vazio" />
                <span className="font-medium text-tinta/80">Só é lido em voz alta, para quem não vê o logotipo.</span>
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xl font-extrabold text-principal">Símbolo e logotipo</legend>
            <p className="mt-1 text-sm text-tinta/80">PNG, SVG, JPG ou WebP. De preferência com fundo transparente; a margem sobrando é cortada.</p>
            <div className="mt-4 grid gap-7">
              <CampoImagem
                peca="simbolo"
                titulo="Símbolo"
                sobre="O desenho sozinho, sem o nome: vai na barra, nas costas das cartas, na mesa e no meio da cartela. O ícone da aba sai dele."
                semImagem="Sem um símbolo, vale o dado da central, nas cores escolhidas."
                endereco={enderecoDaPeca(daPrevia, 'simbolo')}
                tem={!!(trocadas.simbolo === undefined ? salva.imagens.simbolo : trocadas.simbolo)}
                palco={palco}
                placa={rascunho.placa}
                avisos={avisosDoSimbolo}
                aoTrocar={(n) => trocar('simbolo', n)}
              >
                <div className="mt-4 flex items-start gap-3">
                  <Interruptor rotulo="Plaquinha branca atrás do símbolo" descritoPor="sobre-placa" ligado={rascunho.placa} aoMudar={(placa) => mudar({ placa })} />
                  <p id="sobre-placa" className="text-sm">
                    <b className="block">Plaquinha branca atrás do símbolo</b>
                    Na barra e nas telas de entrada, para um símbolo escuro não sumir.
                  </p>
                </div>
              </CampoImagem>
              <CampoImagem
                peca="logotipo"
                titulo="Logotipo"
                sobre="A marca inteira, com o nome da empresa: vai no pé das páginas e nos resultados, sempre sobre branco."
                semImagem="Sem um logotipo, esses lugares ficam sem nada."
                endereco={daPrevia.imagens.logotipo ? enderecoDaPeca(daPrevia, 'logotipo') : null}
                tem={!!daPrevia.imagens.logotipo}
                avisos={avisosDoLogotipo}
                aoTrocar={(n) => trocar('logotipo', n)}
              />
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xl font-extrabold text-principal">Cores</legend>
            <p className="mt-1 text-sm text-tinta/80">São duas: os outros tons do site saem delas.</p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <CampoCor titulo="Principal" sobre="A barra, as mesas e o fundo dos jogos. Melhor uma cor escura: o que vai em cima é branco." cor={rascunho.principal} sugestoes={sugestoes} aoMudar={(principal) => mudar({ principal })} />
              <CampoCor titulo="Destaque" sobre="O botão mais importante, o topo da cartela e o número que acabou de sair." cor={rascunho.destaque} sugestoes={sugestoes} aoMudar={(destaque) => mudar({ destaque })} />
            </div>
            <Avisos textos={avisosDasCores(rascunho)} />
          </fieldset>

          <div className="grid gap-3 border-t-2 border-principal-claro pt-5">
            {erro && (
              <p ref={erroRef} role="alert" className="rounded-[10px] bg-erro-claro px-4 py-3 text-sm font-semibold text-erro">
                {erro}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button type="submit" className="botao botao-destaque" disabled={!mudou || !rascunho.nome.trim() || estado === 'salvando'}>
                {estado === 'salvando' ? 'Salvando…' : 'Salvar a marca'}
              </button>
              {mudou && (
                <button type="button" className="botao botao-claro" onClick={desfazer} disabled={estado === 'salvando'}>
                  Desfazer as mudanças
                </button>
              )}
            </div>
          </div>
        </form>

        <section aria-labelledby="t-previa" className="lg:sticky lg:top-4">
          <h2 id="t-previa" className="text-xl font-extrabold text-principal">
            Prévia
          </h2>
          <div className="mt-3">
            <Previa marca={daPrevia} />
          </div>
        </section>
      </div>
    </>
  );
}

function Avisos({ textos }: { textos: string[] }) {
  return (
    <div role="status">
      {textos.map((t) => (
        <p key={t} className="mt-3 rounded-[10px] border-l-6 border-ouro bg-principal-claro px-3.5 py-2.5 text-sm font-semibold">
          {t}
        </p>
      ))}
    </div>
  );
}

type PropsImagem = {
  peca: Enviavel;
  titulo: string;
  sobre: string;
  semImagem: string;
  /** Nulo: não há o que mostrar. */
  endereco: string | null;
  tem: boolean;
  /** Mostra a imagem também sobre esta cor, que é onde ela vai. */
  palco?: string;
  placa?: boolean;
  avisos: string[];
  aoTrocar: (nova: ImagemNova | null) => void;
  children?: React.ReactNode;
};

function CampoImagem({ peca, titulo, sobre, semImagem, endereco, tem, palco, placa, avisos, aoTrocar, children }: PropsImagem) {
  const id = useId();
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    // O mesmo arquivo, escolhido de novo, também conta.
    e.target.value = '';
    if (!arquivo) return;
    setLendo(true);
    setErro(null);
    try {
      aoTrocar(await prepararImagem(arquivo, peca));
    } catch (x) {
      setErro(textoDoErro(x));
    } finally {
      setLendo(false);
    }
  }

  // eslint-disable-next-line @next/next/no-img-element -- pode ser uma imagem que só existe nesta tela.
  const img = endereco && <img src={endereco} alt="" className="max-h-full max-w-full object-contain" />;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
      <div aria-hidden className="grid h-28 auto-cols-fr grid-flow-col overflow-hidden rounded-[14px] border-2 border-principal-claro sm:self-start">
        <span className="grid min-h-0 min-w-0 place-items-center bg-white p-3.5 text-sm font-semibold text-tinta/70 *:min-h-0">{img ?? 'Nenhum'}</span>
        {palco && (
          <span className="grid min-h-0 min-w-0 place-items-center p-3.5 *:min-h-0" style={{ background: palco }}>
            {placa ? <span className="grid max-h-full place-items-center rounded-[10px] bg-white p-2">{img}</span> : img}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p id={`${id}-t`} className="font-extrabold">
          {titulo}
        </p>
        <p id={`${id}-s`} className="mt-0.5 text-sm">
          {sobre} {!tem && semImagem}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <label className="botao botao-principal relative cursor-pointer px-4 py-2 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-principal">
            {lendo ? 'Abrindo…' : tem ? 'Trocar' : 'Escolher arquivo'}
            <input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" className="sr-only" aria-label={`${titulo}: escolher arquivo`} aria-describedby={`${id}-s`} disabled={lendo} onChange={escolher} />
          </label>
          {tem && (
            <button type="button" className="botao botao-claro px-4 py-2" onClick={() => aoTrocar(null)}>
              Tirar
            </button>
          )}
        </div>
        {erro && (
          <p role="alert" className="mt-3 rounded-[10px] bg-erro-claro px-3.5 py-2.5 text-sm font-semibold text-erro">
            {erro}
          </p>
        )}
        <Avisos textos={avisos} />
        {children}
      </div>
    </div>
  );
}

type PropsCor = { titulo: string; sobre: string; cor: string; sugestoes: string[]; aoMudar: (cor: string) => void };

function CampoCor({ titulo, sobre, cor, sugestoes, aoMudar }: PropsCor) {
  const id = useId();
  /** O código pela metade, enquanto a pessoa escreve. */
  const [escrito, setEscrito] = useState<string | null>(null);

  function escrever(texto: string) {
    const codigo = `#${texto.replace(/[^0-9a-f]/gi, '').slice(0, 6)}`.toLowerCase();
    setEscrito(codigo);
    if (ehHex(codigo)) aoMudar(codigo);
  }

  return (
    <div className="grid content-start gap-2">
      <p className="font-extrabold">{titulo}</p>
      <p id={id} className="text-sm">
        {sobre}
      </p>
      <div className="flex items-stretch gap-2">
        <input type="color" aria-label={`Cor ${titulo.toLowerCase()}`} aria-describedby={id} className="campo-cor" value={cor} onChange={(e) => aoMudar(e.target.value)} />
        <input
          aria-label={`Código da cor ${titulo.toLowerCase()}`}
          className="campo w-32! py-2.5 text-base"
          value={escrito ?? cor}
          onChange={(e) => escrever(e.target.value)}
          onBlur={() => setEscrito(null)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      </div>
      {sugestoes.length > 0 && (
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-bold">Da sua marca:</span>
          {sugestoes.map((s) => (
            <button key={s} type="button" className="amostra-cor" style={{ background: s }} aria-label={`Usar ${s} como cor ${titulo.toLowerCase()}`} aria-pressed={s === cor} onClick={() => aoMudar(s)} />
          ))}
        </div>
      )}
    </div>
  );
}
