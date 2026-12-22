# Arcadee

[Português](README.md) · **English**

A games site for a company's team. It has a bingo for lots of people at once, with the cage spinning on the big screen and each
person's card on their phone, live rooms for dominoes, Pife and hangman, and single-player games to pass the time. Each company
sets its own name, symbol and colors, and the site works over the internet or with no internet at all, on the venue's local
network.

Arcadee is Arcade + Free: the code is free software, under the [MIT license](#credits-and-licenses).

The app, its screens and its code are in Brazilian Portuguese. The detailed docs in `docs/` are in Portuguese too.

![The Arcadee home page](docs/imagens/inicio.jpg)

## Features

- **3D bingo.** The cage spins on the big screen; each person gets a card through a QR code and marks it on their phone (or plays
  with printed cards). Prizes include a line, a column, an X, a Z and a full card, with several prizes per round and an animated
  tiebreaker when two people complete on the same ball. There is a review for people who fell behind, automatic drawing and a
  control panel that shows how close everyone is to each prize. Every round is kept in the archive, ball by ball.
- **Live rooms.** Dominoes, Pife (a Brazilian rummy) and hangman, for 2 to 6 people. Invited players join through a link or a
  code with just a nickname. The computer fills empty seats and plays for anyone who leaves.
- **Single-player games.** Jogo Pixel, minesweeper, solitaire, Spider solitaire and Casa cheia (a 2048 with household items).
  They run in the browser and work offline.
- **Leaderboard.** Every game played by a signed-in user goes to the scoreboard: who wins the most and the record for each game.
- **The company's brand.** Name, symbol, logo and two colors, picked on a screen with a live preview. All other shades come from
  those two.
- **Access.** Administrator, organizer, player and guest. People join through an invite link and pick their own password.
- **Offline.** A laptop becomes the server and phones connect over the venue's Wi-Fi.

![The bingo big screen and the card on a phone](docs/imagens/bingo.jpg)

<table>
  <tr>
    <td><img src="docs/imagens/central.jpg" alt="The bingo control panel, showing the round"></td>
    <td><img src="docs/imagens/domino.jpg" alt="A dominoes table against the computer"></td>
  </tr>
  <tr>
    <td align="center">The control panel, for the organizer</td>
    <td align="center">A dominoes room</td>
  </tr>
</table>

## How it works

Each company has its own installation, with a site and a database of its own. The code is the same for everyone and ships with
no brand. Without one, the site is called Arcadee and uses the default colors.

The draw, the prizes and the rooms are decided on the server. Phones only display and send taps, so nobody wins by marking a
number that wasn't drawn, and anyone who forgot to mark still wins.

## Requirements

- **Node.js 20 or newer**, with npm.
- **A [Neon](https://neon.tech) database** (Postgres). Online, the site talks to the database through Neon's driver. A regular
  PostgreSQL is only used in [offline mode](docs/sem-internet.md).
- **Git**, to get the code. On Windows, the offline scripts run in Git Bash, which comes with it.
- **To publish:** a [Vercel](https://vercel.com) account or your own server with Node.js.

## Install

```bash
git clone https://github.com/Gabriel-Oliveira27/arcadee.git
cd arcadee
npm install
cp .env.example .env
```

In PowerShell, the last line is `Copy-Item .env.example .env`.

In `.env`, set the two database addresses. They are in the Neon dashboard, under **Connect**:

- `DB_POOLER`: the address **with** `-pooler`. The site uses this one.
- `DB`: the same address **without** `-pooler`. It creates and changes the tables.

`.env` holds the database password and never goes into the repository (`.gitignore` already leaves it out).

Then create the tables and the first administrator, and start the site:

```bash
npm run db:push                          # creates the bingo_* tables
npm run acesso -- fulano --papel admin   # creates the administrator "fulano"
npm run dev                              # http://localhost:3500
```

The administrator's temporary password goes to `.env.local`, on the `SENHA_PROVISORIA_FULANO` line, and never shows in the
terminal. On the first login the site asks for a new password. After that, the line can be deleted.

### Environment variables

| Variable           | What it does                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| `DB_POOLER`        | The Neon address with `-pooler`. The site uses this one.                                                    |
| `DB`               | The address without `-pooler`. `npm run db:push` uses this one.                                             |
| `ENDERECO_CONVITE` | Optional. The address used in invite links, like `https://games.company.com`. Without it, the address of whoever creates the invite is used. |
| `ENDERECO_CELULAR` | Optional. When the machine has more than one network, the address in the cards' QR code, like `192.168.0.20:3500`. |
| `PORT`             | Optional. The server port. Defaults to 3500.                                                               |
| `CONFIAR_PROXY`    | Optional. Set to `1` behind a trusted proxy (nginx, Caddy), so the site reads the IP from `x-forwarded-for`. |
| `DB_LOCAL`         | Turns on offline mode. `offline/preparar.sh` sets it.                                                      |

## Publish

### On Vercel

1. Run `npm run db:push` once on your computer, with `.env` pointing to the company's database.
2. On Vercel, import the repository. Next.js is detected automatically.
3. Under **Settings → Environment Variables**, add `DB` and `DB_POOLER` (and `ENDERECO_CONVITE` if you want).
4. Deploy and sign in with the administrator.

### On your own server

```bash
npm run build
npm start      # http://<server>:3500
```

Behind nginx or Caddy with HTTPS, run with `CONFIAR_PROXY=1`. Without it, the server uses the connection's IP, which is the
proxy's.

On party day, always use the production build: the development one is much slower. Measured with the server and simulated
phones on the same computer, with 120 phones online, 95% of requests answered within 0.18 s. With 150 phones in offline mode,
within 0.02 s. The venue's Wi-Fi adds to that.

## First steps on the site

1. Sign in with the administrator and choose the new password.
2. In **Administrar → Marca**, set the company's name, symbol, logo and colors. The preview shows everything before saving.
3. In **Administrar → Convites**, invite the team. Each invite is a link to send over WhatsApp, valid for 7 days and one use.
4. In **Administrar → Tela inicial**, choose which games show up, in what order, and which are open to people without an
   account.

![The brand screen, with the live preview](docs/imagens/marca.jpg)

### The first bingo

1. On the home page, open **Bingo 3D** and create the event. In the **Configurar** tab, choose cards on the phone or printed,
   50 to 100 balls, the prizes and the cage's pace.
2. In the **Cartelas** tab, project the QR code. Each person types their name and gets a card nobody else has.
3. Close the distribution and open the **Sorteador** on the big screen. Space draws a ball, holding space spins the cage faster
   and A turns automatic drawing on.
4. When someone completes a prize, the big screen stops and shows who won. If two people complete on the same ball, the big
   screen runs the tiebreaker.
5. From another computer or a phone, the **Acompanhar** tab follows the round: how close everyone is to each prize, who fell
   behind, and every card.

The [manual](docs/manual.md) (in Portuguese) explains every screen and option.

## Offline

For a party without internet, a Windows or Linux laptop becomes the server:

```bash
bash offline/preparar.sh   # beforehand, online: installs PostgreSQL if missing, copies the database and builds the site
bash offline/iniciar.sh    # at the party: starts the server and shows the address for the phones
```

Whatever happens offline stays on the laptop and doesn't go back to the online database. The step by step and the router tips
are in [docs/sem-internet.md](docs/sem-internet.md) (in Portuguese).

## Commands

| Command                                  | What it does                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                            | The site in development mode, at `http://localhost:3500`.                        |
| `npm run build` and `npm start`          | Builds and starts the production site.                                           |
| `npm run db:push`                        | Creates or updates the tables in the `.env` database.                            |
| `npm run db:studio`                      | Opens Drizzle Studio to browse the database.                                     |
| `npm run acesso -- fulano`               | Creates the user, or resets the password of an existing one.                     |
| `npm run acesso -- fulano --papel admin` | Changes the role (`admin`, `organizador` or `jogador`). Creates the user if missing. |
| `npm run acesso -- fulano --remover`     | Deletes the user.                                                                |
| `npm test`                               | The tests.                                                                       |
| `npm run typecheck` and `npm run lint`   | Types and ESLint.                                                                |
| `npm run bingo:ensaio`                   | Builds a fake bingo in the offline database, for testing.                        |
| `npm run bingo:zerar -- --apagar-tudo`   | Deletes every event, card and the archive. Without the flag, it only warns.      |

## Built with

- [Next.js](https://nextjs.org) 15 and React 19, in TypeScript.
- [Tailwind CSS](https://tailwindcss.com) 4.
- [Drizzle ORM](https://orm.drizzle.team), with the [Neon](https://neon.tech) driver online and [pg](https://node-postgres.com)
  in offline mode.
- [qrcode](https://github.com/soldair/node-qrcode), for the cards' QR code.
- [Vitest](https://vitest.dev) and [ESLint](https://eslint.org).

The cage and the tiebreakers are drawn on canvas, with no game library. Sounds are synthesized in the browser (Web Audio).

## Where things are

| Folder            | What's inside                                                                    |
| ----------------- | -------------------------------------------------------------------------------- |
| `src/app/`        | The screens and the API routes (Next.js App Router).                             |
| `src/domain/`     | The pure rules: card, prizes, games, scoreboard. Tests are in `__tests__`.       |
| `src/server/`     | The database (`db/schema.ts`), sessions, events, rooms and the scoreboard.       |
| `src/components/` | Screen pieces: card, cage, avatars, the top bar.                                 |
| `offline/`        | The offline mode scripts.                                                        |
| `scripts/`        | The `acesso`, `bingo:ensaio` and `bingo:zerar` commands.                         |
| `server.mjs`      | The server: Next.js behind an HTTP server that uses the connection's real IP.    |

What the server guarantees and the full file map are in [docs/como-funciona.md](docs/como-funciona.md) (in Portuguese).

## Contributing

Ideas and bugs go to the [issues](https://github.com/Gabriel-Oliveira27/arcadee/issues). To send a change:

1. Fork the repository and create a branch.
2. Before the pull request, run `npm test`, `npm run typecheck` and `npm run lint`.
3. Open the pull request saying what changes and how you tested it.

A few project conventions:

- **Portuguese.** Code, comments and screens are in Portuguese.
- **Brand colors only.** On a new screen, use the `principal…` and `destaque…` variables and never a hand-written color, so any
  brand works. On a canvas, use `corDaMarca` (`src/components/tema.ts`).
- **Rules in `src/domain/`.** What decides a game is kept apart from the screen and has tests.
- **A new game:** one line in `src/domain/catalogo.ts`, the page in `src/app/jogos/` and the cover in `src/app/capas.tsx`.
- **Database:** a change to `src/server/db/schema.ts` must work with the old code (only add), because whoever updates runs
  `npm run db:push` before deploying.

## Credits and licenses

Arcadee's code is under the [MIT license](LICENSE): you can use, change and distribute it, keeping the copyright notice.

These are not under the MIT license and keep their authors' terms:

- **Jogo Pixel**, by Weslle Lacerda ([original](https://github.com/WeslleeeBR/Jogo-pixel)), used with his permission. The game
  engine, `src/app/jogos/jogo-pixel/motor.js`, with the original's art and sounds, remains his. The levels, the modes and the
  rest of the folder were made for Arcadee, on top of that engine.
- **The cage sound** (`public/sons/globo-girando.mp3`): an excerpt of ["Bingo Spinner"](https://freesound.org/s/634197/), by
  deltaknightone, under CC0 (free to use).
- **Game titles**: the Rimouski typeface, by Typodermic, is used only as finished images. Its free license doesn't allow
  embedding the font in the site or adding its file to the repository.
