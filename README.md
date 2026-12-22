# Arcadee

**Português** · [English](README.en.md)

Um site de jogos para a turma de uma empresa. Tem um bingo para muita gente ao mesmo tempo, com o globo girando no telão e a
cartela no celular de cada um, salas ao vivo de dominó, Pife e forca e jogos de uma pessoa só para passar o tempo. Cada
empresa põe o nome, o símbolo e as cores dela, e o site funciona pela internet ou sem internet, na rede do local da festa.

Arcadee é Arcade + Free: o código é livre, com [licença MIT](#créditos-e-licenças).

![A tela inicial do Arcadee](docs/imagens/inicio.jpg)

## O que tem

- **Bingo 3D.** O globo gira no telão e cada pessoa pega a cartela pelo QR code e marca no celular (ou joga com cartela
  impressa). Vale linha, coluna, X, Z e cartela completa, com vários prêmios na mesma rodada e desempate animado quando duas
  pessoas fecham na mesma bola. Tem revisão para quem ficou para trás, sorteio automático e uma central que mostra quanto falta
  para cada prêmio. Cada rodada fica guardada no arquivo, bola por bola.
- **Salas ao vivo.** Dominó, Pife e forca, de 2 a 6 pessoas. Quem é chamado entra pelo link ou pelo código, só com um apelido. O
  computador completa a mesa e joga por quem sai.
- **Jogos de uma pessoa só.** Jogo Pixel, campo minado, paciência, Paciência Spider e Casa cheia. Rodam no navegador e funcionam
  sem internet.
- **Ranking.** Cada partida de quem tem usuário entra no placar: quem mais ganha e o recorde de cada jogo.
- **A marca da empresa.** Nome, símbolo, logotipo e duas cores, escolhidos numa tela com prévia. Os outros tons saem dessas duas.
- **Acesso.** Administrador, organizador, jogador e convidado. A turma entra por um link de convite e escolhe a própria senha.
- **Sem internet.** Um notebook vira o servidor e os celulares entram pelo Wi-Fi do local.

![O telão do bingo e a cartela no celular](docs/imagens/bingo.jpg)

<table>
  <tr>
    <td><img src="docs/imagens/central.jpg" alt="A central do bingo, com o andamento da rodada"></td>
    <td><img src="docs/imagens/domino.jpg" alt="Uma mesa de dominó com o computador"></td>
  </tr>
  <tr>
    <td align="center">A central, para quem organiza</td>
    <td align="center">Uma sala de dominó</td>
  </tr>
</table>

## Como funciona

Cada empresa tem a sua instalação, com um site e um banco só dela. O código é o mesmo para todas e não traz marca nenhuma. Sem uma
marca, o site se chama Arcadee e usa as cores padrão.

O sorteio, os prêmios e as salas são decididos no servidor. O celular só mostra e manda os toques, então ninguém ganha por marcar
número que não saiu, e quem esqueceu de marcar ganha do mesmo jeito.

## Do que precisa

- **Node.js 20 ou mais novo**, com o npm.
- **Um banco no [Neon](https://neon.tech)** (Postgres). Pela internet, o site fala com o banco pelo driver do Neon. Um
  PostgreSQL comum só entra no [modo sem internet](docs/sem-internet.md).
- **Git**, para baixar o código. No Windows, os scripts do modo sem internet rodam no Git Bash, que vem com ele.
- **Para publicar:** uma conta na [Vercel](https://vercel.com) ou um servidor próprio com Node.js.

## Instalar

```bash
git clone https://github.com/Gabriel-Oliveira27/arcadee.git
cd arcadee
npm install
cp .env.example .env
```

No PowerShell, a última linha é `Copy-Item .env.example .env`.

No `.env`, ponha os dois endereços do banco. Eles estão no painel do Neon, em **Connect**:

- `DB_POOLER`: o endereço **com** `-pooler`. É o que o site usa.
- `DB`: o mesmo endereço **sem** `-pooler`. É o que cria e muda as tabelas.

O `.env` guarda a senha do banco e nunca vai para o repositório (o `.gitignore` já deixa de fora).

Depois, crie as tabelas e o primeiro administrador, e ligue o site:

```bash
npm run db:push                          # cria as tabelas bingo_* no banco
npm run acesso -- fulano --papel admin   # cria o administrador "fulano"
npm run dev                              # http://localhost:3500
```

A senha provisória do administrador vai para o `.env.local`, na linha `SENHA_PROVISORIA_FULANO`, e nunca aparece no terminal.
No primeiro login o site pede uma senha nova. Depois disso, a linha pode ser apagada.

### Variáveis de ambiente

| Variável           | Para quê                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| `DB_POOLER`        | O endereço do Neon com `-pooler`. É o que o site usa.                                                       |
| `DB`               | O endereço sem `-pooler`. O `npm run db:push` usa este.                                                     |
| `ENDERECO_CONVITE` | Opcional. O endereço que vai nos links de convite, como `https://jogos.empresa.com.br`. Sem ele, vale o de quem cria o convite. |
| `ENDERECO_CELULAR` | Opcional. Quando a máquina tem mais de uma rede, o endereço que vai no QR code das cartelas, como `192.168.0.20:3500`. |
| `PORT`             | Opcional. A porta do servidor. O padrão é 3500.                                                            |
| `CONFIAR_PROXY`    | Opcional. Use `1` atrás de um proxy confiável (nginx, Caddy), para o site ler o IP do `x-forwarded-for`.    |
| `DB_LOCAL`         | Liga o modo sem internet. Quem põe é o `offline/preparar.sh`.                                              |

## Publicar

### Na Vercel

1. Rode `npm run db:push` uma vez no seu computador, com o `.env` apontando para o banco da empresa.
2. Na Vercel, importe o repositório. O Next.js é reconhecido sozinho.
3. Em **Settings → Environment Variables**, ponha `DB` e `DB_POOLER` (e `ENDERECO_CONVITE`, se quiser).
4. Publique e entre com o administrador.

### Num servidor próprio

```bash
npm run build
npm start      # http://<servidor>:3500
```

Atrás de um nginx ou Caddy com HTTPS, rode com `CONFIAR_PROXY=1`. Sem ele, o servidor usa o IP da conexão, que é o do proxy.

No dia da festa, use sempre o build de produção: o de desenvolvimento é bem mais lento. Medido com o servidor e os celulares
simulados no mesmo computador, com 120 celulares pela internet, 95% das consultas responderam em até 0,18 s. Com 150 celulares
no modo sem internet, em até 0,02 s. O Wi-Fi do local entra por cima disso.

## Primeiros passos no site

1. Entre com o administrador e escolha a senha nova.
2. Em **Administrar → Marca**, ponha o nome, o símbolo, o logotipo e as cores da empresa. A prévia mostra tudo antes de salvar.
3. Em **Administrar → Convites**, chame a turma. Cada convite é um link para mandar pelo WhatsApp, que vale 7 dias e uma vez só.
4. Em **Administrar → Tela inicial**, escolha quais jogos aparecem, em que ordem e quais abrem para quem não tem usuário.

![A tela da marca, com a prévia ao vivo](docs/imagens/marca.jpg)

### O primeiro bingo

1. Na tela inicial, abra o **Bingo 3D** e crie o evento. Na aba **Configurar**, escolha cartelas no celular ou impressas, de 50 a
   100 bolas, os prêmios e o ritmo do globo.
2. Na aba **Cartelas**, projete o QR code. Cada pessoa põe o nome e recebe uma cartela que ninguém mais tem.
3. Encerre a distribuição e abra o **Sorteador** no telão. Espaço sorteia, segurar o espaço gira o globo mais rápido e A liga o
   sorteio automático.
4. Quando alguém fecha um prêmio, o telão para e mostra quem ganhou. Se duas pessoas fecham na mesma bola, o telão faz o
   desempate.
5. De outro computador ou do celular, a aba **Acompanhar** mostra a rodada: quanto falta para cada prêmio, quem está para trás
   e cada cartela.

O [manual](docs/manual.md) explica cada tela e cada opção.

## Sem internet

Para uma festa sem internet, um notebook com Windows ou Linux vira o servidor:

```bash
bash offline/preparar.sh   # antes, com internet: instala o PostgreSQL se faltar, copia o banco e monta o site
bash offline/iniciar.sh    # na festa: liga o servidor e mostra o endereço para os celulares
```

O que acontece sem internet fica no notebook e não volta para o banco da internet. O passo a passo e os cuidados com o roteador
estão em [docs/sem-internet.md](docs/sem-internet.md).

## Comandos

| Comando                                  | O que faz                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                            | O site em modo de desenvolvimento, em `http://localhost:3500`.                   |
| `npm run build` e `npm start`            | Monta e liga o site de produção.                                                 |
| `npm run db:push`                        | Cria ou atualiza as tabelas no banco do `.env`.                                  |
| `npm run db:studio`                      | Abre o Drizzle Studio para olhar o banco.                                        |
| `npm run acesso -- fulano`               | Cria o usuário, ou zera a senha de quem já existe.                               |
| `npm run acesso -- fulano --papel admin` | Muda o papel (`admin`, `organizador` ou `jogador`). Se ele não existe, é criado. |
| `npm run acesso -- fulano --remover`     | Apaga o usuário.                                                                 |
| `npm test`                               | Os testes.                                                                       |
| `npm run typecheck` e `npm run lint`     | Os tipos e o ESLint.                                                             |
| `npm run bingo:ensaio`                   | Monta um bingo de mentira no banco do modo sem internet, para testar.            |
| `npm run bingo:zerar -- --apagar-tudo`   | Apaga todos os eventos, as cartelas e o arquivo. Sem a opção, só avisa.          |

## Tecnologias

- [Next.js](https://nextjs.org) 15 e React 19, em TypeScript.
- [Tailwind CSS](https://tailwindcss.com) 4.
- [Drizzle ORM](https://orm.drizzle.team), com o driver do [Neon](https://neon.tech) pela internet e o
  [pg](https://node-postgres.com) no modo sem internet.
- [qrcode](https://github.com/soldair/node-qrcode), para o QR code das cartelas.
- [Vitest](https://vitest.dev) e [ESLint](https://eslint.org).

O globo e os desempates são desenhados em canvas, sem biblioteca de jogo. Os sons são sintetizados no navegador (Web Audio).

## Onde fica cada coisa

| Pasta             | O que tem                                                                       |
| ----------------- | ------------------------------------------------------------------------------- |
| `src/app/`        | As telas e as rotas da API (Next.js App Router).                                |
| `src/domain/`     | As regras puras: cartela, prêmios, jogos, placar. Os testes ficam em `__tests__`. |
| `src/server/`     | O banco (`db/schema.ts`), as sessões, os eventos, as salas e o placar.          |
| `src/components/` | As peças das telas: cartela, globo, avatares, a barra do topo.                  |
| `offline/`        | Os scripts do modo sem internet.                                                |
| `scripts/`        | Os comandos `acesso`, `bingo:ensaio` e `bingo:zerar`.                           |
| `server.mjs`      | O servidor: o Next.js por trás de um HTTP que usa o IP real da conexão.         |

O que o servidor garante e o mapa completo dos arquivos estão em [docs/como-funciona.md](docs/como-funciona.md).

## Contribuir

Ideias e problemas vão nas [issues](https://github.com/Gabriel-Oliveira27/arcadee/issues). Para mandar uma mudança:

1. Faça um fork e crie uma branch.
2. Antes do pull request, rode `npm test`, `npm run typecheck` e `npm run lint`.
3. Abra o pull request contando o que muda e como testou.

Algumas combinações do projeto:

- **Português.** O código, os comentários e as telas são em português.
- **Cores só da marca.** Numa tela nova, use as variáveis `principal…` e `destaque…` e nunca uma cor escrita à mão. Assim
  qualquer marca funciona. Num canvas, use `corDaMarca` (`src/components/tema.ts`).
- **Regras em `src/domain/`.** O que decide o jogo fica separado da tela e tem teste.
- **Um jogo novo:** uma linha em `src/domain/catalogo.ts`, a página em `src/app/jogos/` e a capa em `src/app/capas.tsx`.
- **Banco:** uma mudança no `src/server/db/schema.ts` precisa funcionar com o código antigo (só acrescentar), porque quem
  atualiza roda o `npm run db:push` antes de publicar.

## Créditos e licenças

O código do Arcadee está sob a [licença MIT](LICENSE): dá para usar, mudar e distribuir, mantendo o aviso de autoria.

Ficam de fora da licença MIT, com as licenças dos autores:

- **Jogo Pixel**, de Weslle Lacerda ([original](https://github.com/WeslleeeBR/Jogo-pixel)), usado com a autorização dele. O
  motor do jogo, `src/app/jogos/jogo-pixel/motor.js`, com a arte e os sons do original, continua dele. As fases, os modos e o
  resto da pasta foram feitos para o Arcadee, em cima desse motor.
- **Som do globo** (`public/sons/globo-girando.mp3`): trecho de ["Bingo Spinner"](https://freesound.org/s/634197/), de
  deltaknightone, em CC0 (uso livre).
- **Títulos dos jogos**: a letra Rimouski, da Typodermic, entra só como imagem pronta. A licença gratuita dela não permite
  embutir a fonte no site nem pôr o arquivo dela no repositório.
