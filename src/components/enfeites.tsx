'use client';

import { useMemo } from 'react';
import { paletaDa } from '@/domain/marca';
import { useMarca } from './marca-do-site';

/** Gerador pseudoaleatório fixo, para os enfeites saírem iguais no servidor e no navegador. */
function semente(s: number) {
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Sem o destaque: a festa acontece sobre ele e o confete sumiria.
const CORES = ['#ffffff', 'var(--color-ouro)', 'var(--color-principal)', 'var(--color-destaque-claro)', '#ffffff'];
/** Atrás do texto, as tirinhas da cor da letra a engoliriam: com letra branca, vão as escuras; com letra escura, as claras. */
const CORES_ESCURAS = ['var(--color-ouro)', 'var(--color-principal)', 'var(--color-destaque-escuro)', 'var(--color-principal)'];
const CORES_CLARAS = ['#ffffff', 'var(--color-destaque-claro)', 'var(--color-destaque-borda)'];

/** Chuva de confete para o BINGO. */
export function Confete({ quantidade = 130, atrasDeTexto = false }: { quantidade?: number; atrasDeTexto?: boolean }) {
  const marca = useMarca();
  const letraBranca = paletaDa(marca)['sobre-destaque'] === '#ffffff';
  const pedacos = useMemo(() => {
    const r = semente(11);
    const cores = !atrasDeTexto ? CORES : letraBranca ? CORES_ESCURAS : CORES_CLARAS;
    return Array.from({ length: quantidade }, (_, i) => ({
      '--x': `${r() * 100}%`,
      '--cor': cores[i % cores.length],
      '--d': `${2.5 + r() * 2.5}s`,
      '--a': `${-r() * 4}s`,
      '--vento': `${(r() - 0.5) * 30}vw`,
      '--giro': `${(r() - 0.5) * 1440}deg`,
    }));
  }, [quantidade, atrasDeTexto, letraBranca]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pedacos.map((s, i) => (
        <span key={i} className="confete" style={s as React.CSSProperties} />
      ))}
    </div>
  );
}
