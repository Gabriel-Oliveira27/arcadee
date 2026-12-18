import type { Metadata } from 'next';
import { exigirUsuario } from '@/server/sessao';
import { ajustesDoSite } from '@/server/site';
import { FormMarca } from './form-marca';

export const metadata: Metadata = { title: 'Marca • Administração' };
export const dynamic = 'force-dynamic';

export default async function PaginaMarca({ searchParams }: { searchParams: Promise<{ salva?: string }> }) {
  await exigirUsuario('admin');
  const [site, { salva }] = await Promise.all([ajustesDoSite(), searchParams]);
  return (
    <div className="entrar-tela">
      <p className="mt-6 text-tinta/80">Nada muda no site antes de salvar.</p>
      <FormMarca salva={site.marca} acabouDeSalvar={salva !== undefined} />
    </div>
  );
}
