'use client';

import { createContext, useContext } from 'react';
import { MARCA_PADRAO, type Marca } from '@/domain/marca';

const Contexto = createContext<Marca>(MARCA_PADRAO);

/** A marca do site vem do layout, que lê os ajustes uma vez: nenhum componente precisa recebê-la de mão em mão. */
export function MarcaDoSite({ marca, children }: { marca: Marca; children: React.ReactNode }) {
  return <Contexto value={marca}>{children}</Contexto>;
}

export const useMarca = () => useContext(Contexto);
