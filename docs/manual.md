# Manual do Arcadee

[← Voltar ao README](../README.md)

Como usar cada parte do site, tela por tela. Para instalar e publicar, veja o [README](../README.md).

- [Marca](#marca)
- [Acesso](#acesso)
- [Clima do site](#clima-do-site)
- [Telas](#telas)
- [Tela inicial](#tela-inicial)
- [Bingo](#bingo)
- [Salas ao vivo: dominó, Pife e forca](#salas-ao-vivo-dominó-pife-e-forca)
- [Jogos de uma pessoa só](#jogos-de-uma-pessoa-só)

## Marca

Em **Administrar → Marca** (`/admin/marca`), com uma prévia ao vivo. Nada muda no site antes de salvar.

- **Nome do site**: na barra, nas abas do navegador, na entrada, nos convites e no compartilhar das salas.
- **Símbolo**: o desenho sem o nome. Vai na barra, nas costas das cartas e das pedras, no pano da mesa, no meio da cartela e na
  Casa cheia, e dele sai o ícone da aba. Sem um, vale o dado da central, nas cores escolhidas. Um símbolo escuro ganha uma
  plaquinha branca na barra, que dá para ligar e desligar.
- **Logotipo**: a marca inteira, no pé das páginas e nos resultados. Sem um, esses lugares ficam sem nada.
- **Cores**: duas. A **principal** é o palco (barra, mesas e fundos) e o **destaque** é o botão mais importante, o topo da cartela e
  o número que saiu. Os outros tons saem delas, e o texto troca entre branco e escuro para sempre dar para ler. A tela
  sugere as cores do símbolo e avisa quando uma escolha não vai funcionar.

Serve PNG, SVG, JPG ou WebP. O navegador corta a margem, deixa no tamanho certo e manda só o PNG pronto, que fica no banco: não
precisa publicar o site de novo, e a cópia para o modo sem internet já leva a marca.

Não mudam com a marca: o dourado dos prêmios e recordes, o vermelho dos naipes e o dos erros, os desenhos dos produtos da Casa cheia e
a letra dos títulos dos jogos.

## Acesso

O Arcadee pede login. Quem vai jogar um bingo não precisa: entra pelo QR code e a cartela fica presa ao celular. Quem foi
chamado para uma sala de dominó, de Pife ou da forca também não: abre o convite e põe um nick.

| Papel         | O que pode                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------- |
| Convidado     | Sem usuário. Jogar só os jogos que a administração abriu. Não vê os bingos nem o arquivo.          |
| Jogador       | Jogar todos os jogos do Arcadee.                                                                   |
| Organizador   | O mesmo, e criar e conduzir os bingos. No [arquivo](#arquivo), só vê os eventos que criou.         |
| Administrador | Tudo, e cuidar da marca, dos usuários, do clima do site e dos jogos que aparecem. Vê todo o arquivo.  |

O convidado entra por **Jogar como convidado**, na tela de login. Quais jogos ele pode jogar se escolhe em **Administrar →
Tela inicial** (no começo, campo minado e paciência); sem nenhum aberto, o botão some. Só um administrador transforma alguém em organizador.

O jeito mais simples de dar acesso é o **convite** (**Administrar → Convites**, `/admin/convites`): só o nome da pessoa e o
papel. Sai um link `/invite/<código>` (com o endereço do site, como `jogos.empresa.com.br/invite/…`), pronto para copiar, mandar pelo WhatsApp
ou compartilhar. A pessoa abre, vê o próprio nome, escolhe o usuário e a senha e já entra. O link vale 7 dias e uma vez só; na
lista dá para copiar de novo, cancelar, gerar um link novo (o antigo para de valer) e excluir, e o aceito mostra com qual
usuário a pessoa entrou. O código tem 10 letras e números sem os que se confundem (sem 0, o, 1, l, i). Para os links saírem com
outro endereço, ponha `ENDERECO_CONVITE=https://…` no ambiente; sem ele vale o endereço de quem criou o convite (no computador,
o IP da rede, para abrir no celular).

Usuários também são criados direto em **Administrar → Usuários** (`/admin`). Cada um recebe uma senha provisória, mostrada uma
vez só, e escolhe a própria no primeiro acesso, numa tela com o mesmo visual do login. Ali também dá para mudar o papel, gerar
outra senha, tirar dos aparelhos conectados, desligar o acesso e excluir. Ninguém mexe no próprio papel nem se exclui: assim
sempre sobra um administrador.

A lista mostra quem está **on-line agora** (usou o site nos últimos 5 minutos), quando cada um foi visto por último, o último
login e a última coisa que fez, com filtros (On-line agora, Usaram hoje, Nunca entraram): fica fácil ver quem ainda não entrou
e mandar um convite. O "visto" (`visto_em`) é gravado no máximo uma vez por minuto por pessoa.

Cada pessoa cuida da própria conta em **Meu perfil** (`/perfil`), pelo avatar no canto da barra: escolhe um dos 12 avatares
desenhados nas cores da marca (ou fica com as iniciais) e troca a senha. A troca tira a conta dos outros aparelhos.

O primeiro administrador, ou um que perdeu a senha, sai pelo terminal:

```powershell
npm run acesso -- fulano --papel admin   # cria com senha provisória; se já existe, só muda o papel
npm run acesso -- fulano                 # cria, ou zera a senha de quem já existe
npm run acesso -- fulano --remover       # apaga o usuário
```

Por aqui, a senha provisória vai para o `.env.local` (`SENHA_PROVISORIA_<USUARIO>`) e nunca aparece no terminal. Depois do
primeiro login ela não vale mais e a linha pode ser apagada.

## Clima do site

Em **Administrar → Tela inicial**, o site fica no clima **Normal** ou **Natal**. No Natal, a fita do topo vira papel de presente, a
cartela ganha o "de natal", a abertura do telão mostra enfeites pendurados e o BINGO toca Jingle Bells. Os jogos de uma pessoa
só não mudam. A escolha vale para todo mundo, na próxima tela que cada um abrir.

## Telas

| Caminho                     | Para quê                                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `/entrar`                   | Login, com o acesso de convidado.                                                                    |
| `/invite/:codigo`           | O convite: a pessoa escolhe o usuário e a senha e entra. Aberta sem login.                           |
| `/`                         | Início, direto, sem abertura: o destaque, o ranking, os novos jogos e o resto. `/jogos` leva para cá. |
| `/ranking`                  | Quem mais ganha, os recordes de cada jogo e as partidas de quem está olhando.                        |
| `/perfil`                   | O avatar e a troca de senha de quem está usando.                                                     |
| `/trocar-senha`             | O primeiro acesso de quem recebeu uma senha provisória. Fora disso, leva ao perfil.                  |
| `/bingo`                    | Eventos do bingo: criar, renomear, excluir e abrir as telas de cada um.                              |
| `/convidado`                | Os jogos abertos a quem não tem usuário.                                                             |
| `/admin`, `/admin/marca`    | Usuários, clima e jogos da central; e o nome, o símbolo e as cores da empresa.                       |
| `/arquivo`                  | Os jogos guardados, rodada por rodada, com o diário e planilhas para baixar.                         |
| `/eventos/:slug/configurar` | Configuração em quatro passos, com uma demonstração do globo ao vivo.                                 |
| `/eventos/:slug/cartelas`   | QR code e link para os jogadores (tela cheia para projetar), encerrar a distribuição, remover cartela. |
| `/eventos/:slug/sorteio`    | Telão: o globo, a bola da vez e o histórico. Mouse parado esconde o menu "⋯".                         |
| `/eventos/:slug/central`    | Andamento, quem ganhou o quê, quanto falta para o próximo prêmio, cartelas e comandos da rodada.     |
| `/jogar/:slug`              | O jogador põe o nome, recebe uma cartela única, vê as instruções e marca no celular.                 |
| `/jogos/:jogo`              | Jogos de uma pessoa só: `jogo-pixel`, `campo-minado`, `paciencia`, `spider` e `casa-cheia`.          |
| `/jogos/domino`, `/pife`, `/forca` | Abrir uma sala, jogar com o computador ou entrar com um código.                                      |
| `/sala/:codigo`             | A sala ao vivo: o convite, a mesa e o resultado. Aberta a quem tem o link.                           |
| `/admin`                    | Usuários: quem está on-line, o último login e a última ação de cada um.                              |
| `/admin/convites`           | Criar convites só com o nome e cuidar dos enviados.                                                  |
| `/admin/tela-inicial`       | Em que seção e em que ordem cada jogo aparece, o selo de cada um, quais ficam no ar e quais abrem a convidados; o clima. |
| `/admin/auditoria`          | O que cada um fez no site, por dia, com filtro por tipo e por pessoa. Ao lado, o Arquivo dos bingos.  |

## Tela inicial

O início abre direto nos jogos e tem quatro seções. **Em destaque** fica no alto, num carrossel baixo com o ranking ao lado:
passa sozinho a cada 7 segundos (o ponto de agora enche até a troca), segura com o mouse em cima e para de vez no botão de
pausa, ao deslizar com o dedo ou ao escolher um ponto; quem pediu menos movimento no aparelho vê só os pontos. No começo:
Bingo 3D, Jogo Pixel ("Novas fases") e Paciência ("Retrô"). Logo abaixo, a fileira dos **Novos jogos** (selo "Novo"; no
começo, dominó, Pife, forca e Spider) começa pelo **Destaque da semana**, o mesmo cartão com o selo amarelo (só o primeiro
aparece; no começo, a Casa cheia). Embaixo, os **Jogos adicionados** (o resto).
Em **Administrar → Tela inicial** cada jogo tem a seção, a posição (↑ ↓), o selo (um recado curto, como "Novas fases", que
aparece no destaque e no lugar do "Novo"), se fica no ar e se abre a convidados. Seção vazia não aparece. Um jogo que entra
no catálogo cai sozinho em "Jogos adicionados". A escolha fica em `bingo_ajustes` (chaves `vitrine` e `selos`), sem tabela
nova. O bingo só abre para quem organiza; para os outros o cartão explica que se entra pelo QR code.

## Bingo

Do evento criado ao último prêmio. As telas de cada evento estão na [tabela acima](#telas).

### Caminho de um evento

1. **Criar.** O evento aparece na lista como um presente fechado. Clicar nele abre a caixa e pergunta por onde começar:
   configurar o jogo ou já liberar as cartelas (50 bolas, cartela completa).
2. **Configurar.** Cartelas, bolas e prêmios; ritmo do globo; narração, revisão e automático; e a revisão final.
3. **Distribuir.** Cada pessoa pega a cartela pelo QR code. Ao encerrar, a tela já leva para o sorteio.
4. **Sortear.** No telão. Quem quiser acompanhar ou comandar de outro computador usa a central.

### O que dá para configurar

| Item                | Opções                                                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| Cartelas            | No celular ou impressas. Só muda antes da primeira cartela ou bola.                                       |
| Bolas               | 50 a 100. Só muda antes da primeira cartela ou bola.                                                      |
| Centro da cartela   | Símbolo da marca, um avatar ou em branco (casa livre); ou um número a sortear, só antes da 1ª cartela.    |
| Prêmios             | Linha, coluna, linha + coluna, diagonais (X), Z, cartela completa. Só muda antes da 1ª bola da rodada.    |
| O que se ganha      | Opcional, um texto por prêmio ("Fogão 4 bocas"). Dá para corrigir no meio da rodada.                      |
| Quem já ganhou      | Pode ganhar de novo, não pode mais, ou só perde o empate. Vale na rodada ou no evento todo.               |
| Globo               | Velocidade (calma, normal, rápida), tempo de giro (2 a 10 s), bola em destaque (0,5 a 10 s).              |
| Narração            | Uma voz fala a letra e o número. Começa desligada.                                                        |
| Sons                | Volume e som do giro (liga ou desliga), no menu "⋯" do telão ou no ícone do topo. Guardados no aparelho.  |
| Sugestão de revisão | Aviso no canto do telão quando 2 ou 3 pessoas que estão jogando têm números sorteados sem marcar.         |
| Automático          | Uma bola a cada 1 ou 2 minutos.                                                                           |
| Teclas              | Sortear (espaço) e ligar ou pausar o automático (A). Page Down, dos passadores de slides, sempre sorteia. |

R começa e termina a revisão. Esc fecha menus e avisos.

Segurar a tecla de sortear (ou o botão) faz o globo girar cada vez mais rápido; a bola só é sorteada ao soltar. Em uns 3 s
ele chega à velocidade máxima; 1,5 s depois começa a soltar fumaça e, se continuar, pega fogo. Se a janela perder o foco ou algo entrar na frente enquanto a tecla está segurada, ninguém sorteia.

O sorteio automático espera durante a abertura, o BINGO na tela, o desempate, a revisão, a sugestão de revisão e enquanto o telão
estiver escondido (outra aba na frente ou janela minimizada), e recomeça a contagem do zero quando volta. Se o sorteio falhar, ele espera alguns segundos antes de tentar de novo.

### Vários prêmios na mesma rodada

Cada prêmio marcado é de uma pessoa só: a primeira que completar. O sorteio continua com as mesmas cartelas até o próximo,
e a rodada acaba quando o último sai (o automático para sozinho). Se a mesma pessoa pode levar mais de um é uma
[escolha do evento](#quem-já-ganhou); se duas ou mais completam na mesma bola, há um [desempate](#desempate).

- **Linha:** qualquer uma das cinco deitadas.
- **Coluna:** qualquer uma das cinco em pé.
- **Linha + coluna:** uma linha e uma coluna completas na mesma cartela, em qualquer lugar.
- **Diagonais (X):** as duas diagonais juntas.
- **Z:** a primeira linha, a última e a diagonal que liga uma à outra.
- **Cartela completa:** todos os números.

Eventos antigos que valiam quatro cantos ou uma diagonal só continuam com esses prêmios; eventos novos não os oferecem.

Em que bola cada prêmio costuma sair, simulando com as regras do sistema, e em quantas rodadas mais de uma pessoa fecha na
mesma bola e vai para o desempate:

| 50 bolas                  | 30 pessoas     | 60 pessoas     | 100 pessoas    |
| ------------------------- | -------------- | -------------- | -------------- |
| Linha                     | 18ª, empate 24% | 17ª, empate 29% | 15ª, empate 34% |
| Coluna                    | 19ª, empate 30% | 18ª, empate 37% | 16ª, empate 44% |
| Linha + coluna            | 25ª, empate 20% | 24ª, empate 23% | 23ª, empate 26% |
| Diagonais (X)             | 34ª, empate 25% | 32ª, empate 27% | 31ª, empate 34% |
| Z                         | 39ª, empate 27% | 38ª, empate 25% | 37ª, empate 29% |
| Cartela completa          | 45ª, empate 31% | 44ª, empate 30% | 44ª, empate 32% |

Linha e coluna têm a mesma dificuldade: em umas quatro de cada dez rodadas a coluna sai antes. Para um segundo prêmio mais
difícil que o primeiro, use linha + coluna: nunca sai antes da linha.

Quando alguém bate, o telão para na festa, com o prêmio, o nome, o que se ganha e o que ainda está valendo. Os outros
celulares recebem um aviso com as mesmas informações.

Quem pega a cartela com o sorteio andando só ganha com uma bola que sair depois disso.

### Quem já ganhou

No segundo passo da configuração, até a primeira bola da rodada:

- **Pode ganhar de novo:** cada prêmio vale para todo mundo. É o padrão.
- **Um prêmio por pessoa:** depois do primeiro prêmio, a cartela sai da disputa. Se a mesma bola fechar dois prêmios, a
  pessoa leva o maior e o outro continua valendo para os demais.
- **Pode, mas perde o empate:** continua disputando, mas, se empatar com quem ainda não ganhou, o prêmio fica com quem não ganhou. Se só
  uma pessoa sobrar, ela leva sem desempate.

"Já ganhou" conta só a rodada ou o evento todo. Com cartelas impressas a regra não aparece: o sistema não sabe de quem é cada
cartela.

### Desempate

Duas ou mais pessoas na mesma bola: o sorteio para e o telão pergunta como desempatar (teclas 1 a 4, ou "Surpresa").

- **Corrida de bolinhas:** 3, 2, 1, e elas caem por pinos e cata-ventos. Leva a que chegar embaixo primeiro.
- **Roleta:** uma pizza com os nomes gira até parar em um.
- **Lista de nomes:** os nomes descem depressa e vão parando até sobrar um.
- **Pote de bolinhas:** cada nome é escrito numa bolinha, o pote chacoalha e sai uma.

Quem sorteia é o servidor, com o gerador de números do sistema (`node:crypto`), e todos têm a mesma chance em qualquer
brincadeira; ela só mostra o resultado. Um empate tem um resultado só: clicar duas vezes ou ter dois telões abertos não
sorteia de novo. A central e os celulares só mostram quem levou depois que a brincadeira termina no telão.

Com cartelas impressas, ponha os nomes de quem fechou junto em "Outra pessoa fechou na mesma bola".

### Revisão

Quem ficou para trás aparece no aviso e na central. Durante a revisão, "Marcar para quem falta" marca de uma vez, em todas as
cartelas, os números que já saíram. Na central também dá para marcar uma cartela só. Não muda quem ganha: isso é sempre pelas
bolas.

No celular, o topo da cartela diz como ela está: verde com tudo marcado, dourado com quantos números faltam. Depois de 15
segundos sem marcar nada, o dourado ganha "Revisar minha cartela", que acende só os que faltam e apaga o resto até o último ser
marcado. Fora da revisão, ele mostra o número da cartela, o mesmo da central.

### Nova rodada

O telão e a central mostram o que termina (bolas, prêmios que ninguém levou, empate sem decidir) e só começam a rodada
seguinte segurando o botão por um segundo e meio. Um clique sem querer não faz nada.

### Arquivo

Quem organiza chega a ele pelo menu do avatar e pela página do bingo, e vê os eventos que criou. O administrador o encontra em
**Administrar → Arquivo e auditoria**, com os de todo mundo.
Tem tudo de cada rodada: bolas com a hora, prêmios, empates e como foram decididos, todas as
cartelas com o que cada pessoa marcou, e o diário. O diário anota cada bola, marcação, desmarcação, engano, pausa, marcação
automática, cartela entregue ou removida, revisão, prêmio, desempate e mudança de configuração, com a hora e quem fez. Dá para
filtrar e baixar os ganhadores e o diário em planilha, ou tudo em JSON.

Excluir um evento tira ele da lista e fecha o acesso dos celulares, mas os jogos continuam no Arquivo. Das rodadas jogadas antes
de o arquivo existir, só as bolas ficaram guardadas.

### A cartela no celular

Na primeira vez, antes da cartela, aparecem as instruções: como marcar e, depois, o que dá prêmio e o que se ganha. "Eu
entendi" abre a cartela. Elas não voltam a aparecer naquele aparelho; dá para rever no fim da página.

**Marcação automática.** Todo número da cartela que sai já conta como marcado, mesmo com o celular bloqueado. Há três
jeitos de ligar:

- a engrenagem no canto do topo da cartela abre o menu que liga e desliga;
- cinco toques seguidos na casa livre do centro abrem o mesmo menu (com número no centro, não há casa livre);
- da segunda revisão da rodada em diante, uma lâmpada em cima da cartela sugere e já liga.

Quem liga continua assim nas rodadas seguintes, até desligar. Ela não muda quem ganha: isso sempre foi pelas bolas.

### Uma cartela por celular

A cartela fica presa ao navegador. Para que ninguém pegue outra num segundo navegador ou numa aba anônima, cada cartela guarda
de onde foi pedida (um resumo do IP) e como é o aparelho (tela, processador e fuso, iguais em qualquer navegador do mesmo
celular). Nenhum dos dois fica guardado como veio, só um resumo que serve para comparar.

- **Sem internet,** cada celular tem o seu IP na rede da festa, e o mesmo celular pega uma cartela só. Quem pede de novo em outro
  navegador com o mesmo nome abre a mesma cartela, que passa para esse navegador. Com outro nome, o celular avisa qual cartela já
  pegou e pede para falar com quem organiza.
- **Quem divide o celular de verdade:** na central, a conferência da cartela tem "Liberar mais uma neste celular". Tirar a cartela
  também libera o lugar.
- **Pela internet,** todo mundo no Wi-Fi do local sai com o mesmo IP, e dois celulares do mesmo modelo parecem um só. Por isso lá
  ninguém é barrado: a central ganha o filtro "Mesmo celular" e marca, na linha e na conferência, as cartelas que talvez sejam do
  mesmo aparelho. Quem organiza decide pelos nomes e tira a que sobrar.
- O que vale está em `src/domain/celular.ts`.

### Cartelas impressas

O sistema só sorteia: não há QR code nem placar de cartelas. Quando alguém gritar, use "Gritaram BINGO" no telão: o
sorteio para e mostra todas as bolas que saíram, para conferir no olho. Valendo, quem confere diz qual prêmio foi e, se
quiser, o nome de quem ganhou. Os prêmios que já saíram ficam guardados no evento e valem para todas as telas.

### Nomes

Na central e na lista de cartelas os nomes ficam desligados: aparece "Cartela 12". O botão "Mostrar nomes" liga, só
naquele navegador e até fechar a aba. Quando sai um prêmio, o telão mostra "Prêmio Liberado!", o nome de quem ganhou e o
que levou.

## Salas ao vivo: dominó, Pife e forca

Uma pessoa com usuário abre a sala, escolhe quantos lugares e até quantos pontos, e manda o convite: link, QR code ou o código de
cinco letras. Quem recebe só põe um nick, sem cadastro. Convidado abre sala se o jogo estiver aberto a convidados em
**Administrar**; entrar pelo convite é sempre livre.

- **Começa sozinha** quando a mesa enche. Quem abriu pode começar antes, só com quem chegou ou completando com o computador.
- **Anda sozinha:** compra e passa a vez no dominó, joga pelo computador e dá a próxima rodada.
- **Quem demora** (40 s no dominó e na forca, 60 s no Pife) fica ausente, e o computador joga por ele até ele tocar em "Voltar a jogar".
  Sozinho com o computador, ninguém tem pressa.
- **Quem sai** dá o lugar ao computador. Quem chega com a partida andando assume o lugar de um computador, com a mão e os pontos
  dele; sem lugar, assiste.
- A sala é apagada um dia depois da última jogada.
- **A mesa:** os outros sentam em volta, no sentido do jogo (em duplas, o parceiro fica de frente), com a mão de costas. Cada pedra ou
  carta voa da mão de quem jogou até a mesa, e do monte ou do lixo até a mão de quem comprou. Quem está na vez brilha, com o tempo
  no anel em volta. No fim da rodada todos mostram o que sobrou. Na forca, é a letra que voa de quem disse até a folha.

**Dominó** (2 a 4, ou duplas). Sete pedras para cada um; a primeira rodada abre com a maior carroça, as outras com quem ganhou. Sem
pedra que sirva, compra até ter; sem monte, passa. Batida simples vale 1 ponto, de carroça 2, lá e lô (a pedra servia nas duas
pontas) 3, cruzada (carroça nas duas pontas) 4. Com o jogo fechado, a menor mão leva 1; empatada, ninguém leva. Com cinco
carroças na mão de alguém, as pedras são embaralhadas de novo.

**Pife** (2 a 6). Dois baralhos, sem curinga, nove cartas. Trinca: três ou quatro cartas do mesmo número, de naipes diferentes.
Sequência: três ou mais seguidas do mesmo naipe, com o ás antes do 2 ou depois do rei. Bate quem arrumar as nove (1 ponto) ou as
dez (2 pontos). A carta do lixo que fecha o jogo de alguém serve para bater fora da vez, até o próximo comprar. "Arrumar" separa
as cartas em jogos; dá para arrastar para mudar a ordem ou descartar.

**Forca** (2 a 6). A palavra e o boneco são de todos, e cada um risca com a caneta da sua cor: dá para ver quem achou cada letra e quem
desenhou cada parte do boneco. Acertou a letra, joga de novo; errou, o boneco ganha uma das seis partes e a vez passa. Quem completa
leva 1 ponto. Chutar a palavra inteira com três letras diferentes ou mais ainda escondidas vale 2; chute errado custa duas partes.
Boneco pronto, ninguém leva. Acento e cedilha não contam: quem diz A acha também Á e Ã.

- **Quem põe a palavra:** o site, de uma lista com mais de 300, com o assunto como dica; ou a turma, uma pessoa por rodada, que escreve a
  palavra (90 s) enquanto os outros esperam. Se ninguém adivinhar, o ponto é de quem escreveu.
- **Para pôr mais palavras:** `src/domain/jogos/palavras.ts`. É só acrescentar no assunto certo; um teste confere tamanho e repetição.
- O computador não olha a palavra: vai pelas letras mais comuns e, com mais da metade à mostra, procura na lista o que cabe ali.

As regras mudam de mesa para mesa. As daqui estão em `src/domain/jogos/` (`domino.ts`, `pife.ts` e `forca.ts`), e aparecem em "Como se joga".

## Jogos de uma pessoa só

Ficam na página inicial (o ícone "Jogos" do topo leva a ela), com o mesmo login. Rodam inteiros no navegador, sem tocar no banco, e funcionam no modo sem
internet. A partida das paciências e a da casa cheia continuam de onde pararam. Para tirar um deles do ar, desligue em
**Administrar → Tela inicial**.

**Placar de todos.** Cada partida que acaba, de quem entrou com usuário, vai para o banco (`bingo_placar`): o tempo, os
pontos e se ganhou. Vale para os jogos de uma pessoa só (cada modo à parte: o tamanho do campo minado, a compra da paciência,
os naipes do Spider, cada fase do Jogo Pixel) e para as salas ao vivo; o convidado e quem entra numa sala só com o nick ficam
de fora. Em `/ranking`, "Quem mais ganha" soma as vitórias no geral ou por grupo (Cartas, Ao vivo, Ação), cada jogo tem a
tabela com a melhor marca de cada pessoa (menor tempo, mais pontos, ou mais vitórias no dominó, Pife e forca) e cada um vê as
próprias partidas; com a aba aberta, a página se atualiza a cada 30 segundos. O início mostra os quatro primeiros de "Quem
mais ganha", com o avatar de cada um.

O navegador põe cada partida numa fila (`jogos:u<id>:enviar`) e só a tira de lá quando o servidor confirma
(`POST /api/placar`, até 30 envios a cada 10 minutos por pessoa); sem internet, ela sobe na próxima partida ou página. O
que cada aparelho guardava antes do placar ir para o banco (`jogos:placar`) sobe uma vez, para o usuário de quem jogou. O
banco soma o placar por pessoa, jogo e modo (`src/server/placar.ts`), com as regras de `src/domain/placar.ts`. O resultado
vem do navegador: o servidor confere se ele faz sentido, mas não refaz a partida.

No fim da partida, ganhando ou perdendo, um aviso mostra a pontuação, o recorde e o botão de jogar de novo. Na paciência, perder
é não ter mais jogada que ajude; dali dá para repetir as mesmas cartas ou voltar para a mesa e desfazer.

- **Jogo Pixel:** de Weslle Lacerda ([original](https://github.com/WeslleeeBR/Jogo-pixel)), usado com a autorização dele. Resgate de helicóptero no meio
  da tempestade. O código é o dele, em `src/app/jogos/jogo-pixel/motor.js`; o que mudou para caber aqui e para jogar no
  computador está marcado com `central:`. Setas ou WASD pilotam e P pausa; em **Configurar teclas** dá para trocar
  (duas teclas por ação, guardadas no aparelho). O fim de jogo é a tela do próprio jogo.
  - **Abertura:** a espera aparece como uma barra de "carregando" em pixel. Depois, **Jogar**, **Configurar teclas** e
    **Conquistas**. Jogar abre os três modos.
  - **História:** cada fase é um capítulo, com uma cena de diálogo antes e outra depois (a comandante, quem pilota, a
    meteorologista e o mecânico). Os capítulos abrem um a um, numa carta; o primeiro vem depois de um prólogo, e o último
    fecha com um epílogo. O texto fica em `roteiro.ts`.
  - **Campanha:** uma operação de oito missões seguidas, em mapas da história com condições a mais (noite, neblina, vento,
    tornado, contra o relógio, casco frágil). São três helicópteros: perder um não zera a operação, perder os três sim.
    Entre uma missão e outra, a oficina oferece três melhorias e se escolhe uma. Vale no placar pelos resgatados. Regras
    em `campanha.ts`.
  - **Arcade:** começa no mar sem fim, o do jogo original do Weslle. A cada oito resgatados abre um corredor no
    céu; atravessar com a corda vazia fecha a tela, troca de mapa e devolve 40% do casco. Os resgatados somam de um mapa
    para o outro.
  - **Em todos os modos:** caixas de suprimento caem de paraquedas (conserto, escudo e turbo, por alguns segundos), e
    alguns mapas têm estrelas escondidas para achar.
  - **Conquistas:** cada uma tem bronze, prata e ouro (resgatar, pescar com a corda, voar sem perder ninguém...), e seis
    troféus fecham a coleção. Tudo fica no aparelho. A lista fica em `conquistas.ts`; a conta, em `progresso.ts`.
  - **Fases:** mar aberto, cidade alagada, fogo na plataforma, mar de gelo, ilha do vulcão, o último navio, a represa, o
    pantanal e o olho do furacão. Cada uma tem mapa, história e perigo próprios, e até três estrelas: cumprir a meta,
    chegar com o casco acima de 50% e terminar no tempo. Foram feitas aqui, em cima do motor do Weslle.
  - **Criar outra fase:** cada uma é um arquivo em `src/app/jogos/jogo-pixel/fases/`. Copie a mais parecida, acrescente em
    `index.ts` e ela entra na história e no arcade. O capítulo dela vai em `roteiro.ts`. O que dá para usar está
    explicado em `tipos.ts`.
- **Campo minado:** a primeira casa nunca explode. Botão direito, F ou segurar o dedo põe a bandeira. No celular em pé os
  campos são mais estreitos e têm recorde próprio.
- **Paciência:** compra de uma ou de três. Clicar leva a carta para o melhor lugar; também dá para arrastar. C compra, Z
  desfaz (até um "Novo jogo" sem querer), H dá uma dica, e 1 a 7 levam a carta escolhida para a coluna.
- **Paciência Spider:** dois baralhos e dez colunas, com 1, 2 ou 4 naipes (cada um com o seu recorde). A sequência do rei ao ás no
  mesmo naipe sai da mesa; com oito fora, acabou. C usa o monte, que não sai com coluna vazia; Z desfaz, H dá uma dica, e 1 a 9 e 0
  levam a carta escolhida para a coluna.
- **Casa cheia:** um 2048 com as coisas de casa, do ventilador até a casa pronta. Setas, WASD ou deslizar o dedo.
