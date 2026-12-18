import type { Metadata } from 'next';
import Link from 'next/link';
import { MolduraEntrada } from '@/components/moldura-entrada';
import { CODIGO_VALIDO, problemaNoConvite } from '@/domain/convites';
import { NOME_PAPEL, sugerirUsuario } from '@/domain/papeis';
import { conviteDoCodigo } from '@/server/convites';
import { usuarioAtual } from '@/server/sessao';
import { ajustesDoSite } from '@/server/site';
import { FormConvite } from './form-convite';

export const metadata: Metadata = { title: 'Convite', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** O link do convite: a pessoa vê para quem é, escolhe o usuário e a senha, e já entra na central. */
export default async function PaginaConvite({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const [convite, eu, site] = await Promise.all([CODIGO_VALIDO.test(codigo) ? conviteDoCodigo(codigo) : null, usuarioAtual(), ajustesDoSite()]);
  const problema = problemaNoConvite(convite, new Date());

  if (!convite || problema)
    return (
      <MolduraEntrada titulo="Convite indisponível" descricao={problema}>
        <Link href="/entrar" className="botao-entrar">
          Ir para a entrada
        </Link>
      </MolduraEntrada>
    );

  const primeiro = convite.nome.split(' ')[0];
  return (
    <MolduraEntrada
      titulo={`Olá, ${primeiro}!`}
      descricao={
        <>
          Você recebeu um convite para o site de jogos {site.marca.nome}{convite.papel !== 'jogador' && <>, como {NOME_PAPEL[convite.papel].toLowerCase()}</>}.
          Escolha o seu usuário e a sua senha para entrar.
        </>
      }
    >
      {eu && (
        <p className="mb-4 rounded-lg bg-principal-claro px-3 py-2 text-sm">
          Este aparelho está conectado como <b>{eu.nome}</b>. Ao criar o acesso, ele passa a ser de {primeiro}.
        </p>
      )}
      <FormConvite codigo={codigo} sugestao={sugerirUsuario(convite.nome)} />
    </MolduraEntrada>
  );
}
