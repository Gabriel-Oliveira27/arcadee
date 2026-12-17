import type { Metadata } from 'next';
import Link from 'next/link';
import { Cabecalho } from '@/components/cabecalho';
import { Icone } from '@/components/icones';
import { exigirUsuario } from '@/server/sessao';
import { ajustesDoSite } from '@/server/site';
import { FormMarca } from './form-marca';

export const metadata: Metadata = { title: 'Marca' };
export const dynamic = 'force-dynamic';

export default async function PaginaMarca({ searchParams }: { searchParams: Promise<{ salva?: string }> }) {
  const usuario = await exigirUsuario('admin');
  const [site, { salva }] = await Promise.all([ajustesDoSite(), searchParams]);
  return (
    <>
      <Cabecalho site={site} usuario={usuario} administrando />
      <main className="conteudo respiro">
        <Link href="/admin" className="inline-flex items-center gap-1 font-bold text-principal underline-offset-4 hover:underline">
          <Icone nome="esquerda" className="size-4" />
          Administração
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-principal">Marca</h1>
        <p className="mt-1 max-w-2xl text-tinta/80">O nome, o símbolo e as cores da empresa, em todas as telas e jogos. Nada muda no site antes de salvar.</p>
        <FormMarca salva={site.marca} acabouDeSalvar={salva !== undefined} />
      </main>
    </>
  );
}
