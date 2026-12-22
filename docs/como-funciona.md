# Como o Arcadee funciona por dentro

[← Voltar ao README](../README.md)

Para quem vai mexer no código: o que o servidor garante e onde fica cada coisa.

## Quem decide é o servidor

- Ganhar é calculado pelas bolas sorteadas, não pelas marcações: quem esqueceu de marcar ganha do mesmo jeito.
- Uma bola só conta para jogadores e placar depois de chegar ao histórico; o próximo sorteio espera por isso.
- Marcar só vale para número da própria cartela que já saiu. Três tentativas de marcar número que não saiu, em 30 s,
  pausam a marcação por 10 s. Toques demais seguidos também são recusados.
- A marcação automática é do servidor: nenhum toque passa pela rede, então ela não esbarra nesses limites.
- Número que acabou de aparecer no telão, mas ainda não foi para o histórico, não conta como erro: o celular mostra a
  célula tracejada e marca sozinho quando a bola chega.
- Cada marcação é um único UPDATE no banco, com versão: toques rápidos não se perdem e uma resposta antiga não
  desfaz uma marcação nova.
- A cartela é presa ao celular por um cookie com token (o banco guarda só o hash). Se a resposta se perder no Wi-Fi e
  a pessoa tocar de novo em "Pegar minha cartela", ela recebe a mesma cartela (não fica cartela fantasma no placar).
- O sorteio só grava a bola se o evento ainda estiver como foi lido (mesma rodada, sem revisão, sem bola a caminho, sem empate
  por decidir). O pedido do automático só vale com o automático ligado.
- Começar outra rodada guarda a que terminou no mesmo comando: ou as duas coisas acontecem, ou nenhuma. O pedido diz que
  rodada está terminando, então dois cliques não pulam uma.
- Nenhum telão mostra bola sem giro: com dois abertos, o globo do outro gira também e os dois terminam juntos.
- Nas salas, cada aparelho só recebe as próprias cartas e quantas os outros têm; as mãos e o monte ficam no servidor até alguém
  bater. Na forca, a palavra só sai de lá no fim da rodada (quem a escreveu já sabe). O lugar é preso ao aparelho por um cookie com segredo (o banco guarda só o hash).
- Cada lance na sala só grava se ninguém gravou antes (uma versão no banco): dois ao mesmo tempo não se atropelam. Não há processo
  por sala: é a consulta de quem está com ela aberta, a cada segundo, que faz o que já passou da hora.
- Login: 5 tentativas a cada 5 minutos por aparelho e usuário, e 20 por aparelho no total. Sessão de 12 horas.
- O `server.mjs` troca o `x-forwarded-for` pelo IP real da conexão, então um cabeçalho inventado não escapa dos
  limites. Atrás de um proxy confiável (nginx, Caddy), rode com `CONFIAR_PROXY=1`.
- Pedidos que mudam algo só valem vindos do próprio site (origem conferida no middleware); as telas não abrem em
  iframe de outro site.

## Estrutura

- `src/domain/`: regras puras (cartela, sorteio, prêmios, estatísticas), testadas em `src/domain/__tests__`.
- `src/domain/premios.ts`: o que dá prêmio, quem ganhou e o que falta. Fica na coluna `padroes` do evento.
- `src/domain/jogo.ts`: modos, limites, teclas e etapas de um evento.
- `src/domain/catalogo.ts`: os jogos. Para pôr mais um: uma linha aqui, a página em `src/app/jogos/` e a
  capa em `src/app/capas.tsx`.
- `src/domain/jogos/`: as regras desses jogos. As telas ficam em `src/app/jogos/`. As duas paciências usam o mesmo motor de
  cartas, `mesa-de-cartas.tsx` (arrastar, teclado, dar as cartas, sair uma de cada vez). Só a carta que está virando tem dois lados: as
  paradas são uma folha só, para o celular aguentar 104.
- `src/domain/sala.ts`: a sala ao vivo (lugares, computador, prazos, placar, o que cada um vê). `src/server/salas.ts` grava e lê;
  as telas ficam em `src/app/sala/`.
- `src/app/sala/encenacao.ts`: numa consulta podem chegar vários lances; aqui eles voltam a acontecer um de cada vez na tela, e o último
  quadro é sempre a sala do servidor. `voar.ts` anima cada peça a partir de onde ela estava. Quem pediu menos movimento no aparelho
  vê tudo parado.
- `src/domain/papeis.ts` e `site.ts`: o que cada papel pode e os ajustes do site (o clima e a tela inicial). Quem confere é
  `src/server/sessao.ts`.
- `src/domain/convites.ts` e `src/server/convites.ts`: os convites (`bingo_convites`). Aceitar reserva o convite e cria o
  usuário na mesma ida; se o usuário já existir, o convite volta a valer.
- `src/domain/placar.ts` e `src/server/placar.ts`: as partidas, o placar e o ranking (`bingo_placar`). `src/app/jogos/partida.ts`
  manda as partidas e guarda no aparelho as que ainda não subiram.
- `src/domain/auditoria.ts` e `src/server/auditoria.ts`: o registro do que cada um faz (`bingo_auditoria`, guardado por um
  ano) e a presença (on-line, visto hoje). Anotar nunca derruba o que se estava fazendo.
- `src/domain/avatares.ts` e `src/components/avatar.tsx`: os avatares, desenhados em SVG, e as iniciais de quem não escolheu.
- `src/components/moldura-entrada.tsx`: a moldura do login, do convite e do primeiro acesso. A imagem são as capas dos
  próprios jogos (`src/app/capas.tsx`), numa parede inclinada cujas colunas andam devagar (a do meio desce, as outras
  sobem), com o controle (`src/app/entrar/controle.webp`) boiando na frente.
- `src/app/(central)/`: as telas do site (início, ranking, perfil, administração, arquivo, convidado). O layout desenha a
  barra do topo uma vez: na troca de tela ela fica parada e a pílula da tela de agora desliza (`nav-central.tsx`); só o
  conteúdo passa pelo esqueleto (o `loading.tsx` de cada tela, com `src/components/esqueleto.tsx`) e entra subindo. A
  administração tem o próprio layout, com as abas. O grupo não muda os endereços.
- Animações (vindas da Central Z, em `src/app/animacoes.css`): `.entrar-tela` e `.em-sequencia` (a tela e os cartões que
  chegam), o brilho do esqueleto e a faixa do alto nas trocas demoradas (`barra-navegacao.tsx`). `segmentado.tsx` são as abas
  com o destaque que desliza (o ranking), com `use-deslize.ts`. Quem pediu menos movimento vê tudo parado.
- `src/components/cabecalho.tsx`: a barra do topo. Num jogo ela é fina: o jogo de agora abre um menu com os outros, em
  grupos (Bingo, Com a turma, Sozinho), e o botão de tela cheia (`tela-cheia.tsx`) esconde a barra; um botão pequeno no canto
  volta.
- `src/domain/desempate.ts` e `src/components/desempate/`: o desempate. Cada brincadeira é um desenho em canvas que é só uma
  conta sobre o tempo e a semente do servidor; por isso dois telões mostram a mesma cena.
- `src/domain/registros.ts`: os tipos do diário e a frase de cada um. `src/server/registros.ts` grava e lê.
- `src/server/arquivo.ts`: as rodadas guardadas (`bingo_partidas`). `src/server/rodada.ts`: encerrar, nova rodada e
  desempate.
- `src/domain/marca.ts`: a marca e os tons que saem das duas cores dela. O `layout.tsx` põe os tons no `<html>` como
  `--color-principal…` e `--color-destaque…`; os de `globals.css` são os da marca padrão, e um teste confere se batem. Numa tela nova,
  use esses nomes, e nunca uma cor escrita à mão. Num canvas, `corDaMarca` (`src/components/tema.ts`).
- `src/components/marca.tsx`: o símbolo, o logotipo e o nome, que vêm do contexto `MarcaDoSite`. As imagens saem de
  `src/app/marca/[peca]/route.ts`, e ficam em `bingo_ajustes` (`marca:simbolo`, `marca:logotipo`, `marca:icone`).
- `src/app/admin/marca/`: a tela da marca. `pontos.ts` lê a imagem enviada: margem, formato e cores.
- `src/components/titulo.tsx`: os títulos dos jogos na letra Rimouski. A licença gratuita só permite imagens
  prontas: não embuta a fonte no site nem ponha o arquivo dela no repositório.
- `src/domain/horario.ts`: as datas e horas do arquivo, no horário de Brasília. Para uma empresa em outro fuso, mude ali.
- `src/server/`: banco (`db/schema.ts`), sessões e senhas, limites de tentativa, eventos e jogador.
- `src/app/api/*`: rotas finas sobre `src/server`.
- `src/components/cartela.tsx`: a cartela desenhada igual ao PDF (medidas em `cqw`, escala em qualquer tela).
- `src/components/globo-fisica.ts`: a física do globo em 3D (gravidade, choques, atrito, bolas que rolam), num passo
  fixo. O globo gira, para com a boca para baixo, a portinhola abre e a bola cai no copinho.
- `src/components/globo-fogo.ts`: a fumaça e o fogo do embalo máximo.
- `src/components/globo.tsx`: o desenho em canvas. `palco-globo.tsx` junta o globo, a bola em destaque e os sons.
- Tamanhos de tela: a letra base cresce aos poucos com a largura (`html` em `globals.css`), sem degraus, para o zoom sempre
  aumentar. Em tela baixa e larga (celular deitado, zoom alto), `.moldura` e `.sala` põem o placar ao lado do jogo. O que não cabe
  na barra vai para um menu com nome.
- `offline/` e `scripts/copiar-banco.mjs`: o modo sem internet.
- `server.mjs`: o servidor (Next por trás de um http que usa o IP real da conexão).
- `src/components/timbres.ts`: os sons, sintetizados com Web Audio. Só o giro do globo é uma gravação, que acompanha a
  velocidade da gaiola. `sons.ts` toca na hora certa, narra as bolas e guarda as escolhas de som no aparelho.
- `public/sons/globo-girando.mp3`: trecho de ["Bingo Spinner"](https://freesound.org/s/634197/), de deltaknightone, em CC0
  (uso livre, sem exigir crédito).

## Testes

```bash
npm test            # os testes (Vitest)
npm run typecheck   # os tipos (TypeScript)
npm run lint        # o ESLint
```

Para ver o bingo cheio sem abrir um celular para cada pessoa, `npm run bingo:ensaio` monta no banco do modo sem internet um evento
com jogadores de mentira e um caso pronto para o telão (empate, cartelas impressas, evento lotado). Ele nunca mexe no banco da
internet. Os cenários estão no começo de `scripts/ensaio.mts`.

`npm run bingo:zerar -- --apagar-tudo` apaga todos os eventos e cartelas, e o Arquivo junto (inclusive os de verdade; sem a
opção, só avisa).
