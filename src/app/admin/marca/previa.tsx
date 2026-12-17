import { FrenteCarta, VersoCarta } from '@/components/carta-baralho';
import { Cartela } from '@/components/cartela';
import { Logotipo, Marca } from '@/components/marca';
import { MarcaDoSite } from '@/components/marca-do-site';
import { VersoPedra } from '@/components/pedra';
import { variaveisDa, type Marca as TipoMarca } from '@/domain/marca';

const NUMEROS = [3, 14, 22, 37, 41, 7, 12, 25, 33, 48, 1, 19, 0, 36, 44, 9, 16, 28, 31, 50, 5, 11, 24, 39, 46];
const MARCADOS = new Set([14, 25, 36, 1, 46]);
const DAMA_DE_OUROS = 24;

const carta = (c: string, giro: number) => ({ '--c': c, position: 'relative', rotate: `${giro}deg` }) as React.CSSProperties;

/** Um pedaço de cada lugar em que a marca aparece, feito com as peças de verdade do site. */
export function Previa({ marca }: { marca: TipoMarca }) {
  return (
    <MarcaDoSite marca={marca}>
      <div
        role="img"
        aria-label="Prévia da marca na barra, na abertura, nas cartas, na cartela e nas páginas claras"
        className="overflow-hidden rounded-[24px] border-2 border-principal-claro bg-white text-tinta select-none"
        style={variaveisDa(marca) as React.CSSProperties}
      >
        <div aria-hidden className="bg-principal text-white">
          <div className="fita h-1.5" />
          <div className="flex items-center gap-3 px-4 py-2.5">
            <Marca link={false} altura={20} />
            <span className="ml-auto flex flex-none gap-1 text-sm">
              <span className="rounded-[8px] bg-white px-2.5 py-1 font-extrabold text-principal">Jogos</span>
              <span className="rounded-[8px] bg-white/15 px-2.5 py-1 font-extrabold max-sm:hidden">Arquivo</span>
            </span>
          </div>
        </div>
        <div aria-hidden className="grid justify-items-center gap-5 bg-principal-fundo px-4 pt-7 pb-6 text-white">
          <Marca link={false} altura={54} forma="bloco" />
          <span className="botao botao-destaque px-7">Começar</span>
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <span className="flex">
              <span className="carta" style={carta('3.6rem', -8)}>
                <VersoCarta />
              </span>
              <span className="carta -ml-5" style={carta('3.6rem', 7)}>
                <FrenteCarta carta={DAMA_DE_OUROS} />
              </span>
            </span>
            <span className="block h-20 w-10 flex-none">
              <VersoPedra />
            </span>
            <span className="block w-24 flex-none rounded-[8px] bg-white p-1.5 sm:w-28">
              <Cartela numeros={NUMEROS} marcados={MARCADOS} />
            </span>
          </div>
        </div>
        <div aria-hidden className="grid gap-3 px-4 pt-4 pb-5">
          <p className="text-lg leading-tight font-extrabold text-principal">O que vamos jogar?</p>
          <p className="text-sm">
            Os textos ficam nesta cor, e o que <b className="text-destaque-texto">acabou de sair</b> no destaque.
          </p>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="botao botao-principal px-4 py-2">Nova sala</span>
            <span className="botao botao-claro px-4 py-2">Arquivo</span>
            <span className="botao botao-destaque-claro px-4 py-2">BINGO</span>
          </div>
          <Logotipo className="justify-self-center p-0! pt-2! text-lg" />
        </div>
      </div>
    </MarcaDoSite>
  );
}
