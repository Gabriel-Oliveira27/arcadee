import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import { MarcaDoSite } from '@/components/marca-do-site';
import { corDoPalco, enderecoDaPeca, variaveisDa } from '@/domain/marca';
import { ajustesDoSite } from '@/server/site';
import './globals.css';
import './animacoes.css';
import './jogos/jogos.css';
import './sala/sala.css';

// Mesma família da cartela do PDF (Montserrat Black nos números e no "Bingo", Bold no "de natal").
const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-montserrat',
});

export async function generateMetadata(): Promise<Metadata> {
  const { marca } = await ajustesDoSite();
  return {
    title: { default: marca.nome, template: `%s • ${marca.nome}` },
    description: 'Bingo com telão e cartela no celular, e jogos para passar o tempo.',
    icons: { icon: enderecoDaPeca(marca, 'icone'), apple: enderecoDaPeca(marca, 'icone') },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { marca } = await ajustesDoSite();
  return { themeColor: corDoPalco(marca.principal), width: 'device-width', initialScale: 1 };
}

// A marca e o clima do site vêm do banco: nenhuma página pode ficar pronta desde a montagem, nem a de "não encontrada".
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { tema, marca } = await ajustesDoSite();
  return (
    <html lang="pt-BR" data-tema={tema} className={`${montserrat.variable} h-full antialiased`} style={variaveisDa(marca) as React.CSSProperties}>
      <body className="min-h-full font-sans">
        <MarcaDoSite marca={marca}>{children}</MarcaDoSite>
      </body>
    </html>
  );
}
