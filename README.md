# Twinly

Twinly is a two-player browser game about shared instincts. Choose a game, answer independently and see how closely your decisions match.

## Ways to play

- **Play online** opens the game list. Select a title to search for another player in that game, or choose **Mixed games** for variety. Both players get the same ten challenges. The server assigns Violet and Orange as nicknames. No code or account is required. Cancel the search to switch queues.
- **Private rooms** let the host choose 5, 10, 15, 20 or endless rounds. Share the invitation link or enter the six-character code under **Join room**. Both players use the host’s selection.
- **Solo** on a game ticket opens a practice round with an example answer. The [daily challenge](#daily-leaderboard) compares one photo pick with the crowd.

**Live counts** reflect browser connections on the same server. Tabs in the same browser profile share a random local presence ID and count once. Separate profiles, private sessions and devices can count separately. Online includes visitors, while each public queue shows players waiting and playing separately. Private rooms hold two players and are excluded from public queue counts. Finished games drop out of the active counts.

Each player has a separate timer and moves forward immediately after locking in. A comparison appears only once both players finish that round. At expiry the server submits a valid saved draft or skips the round. Skipped rounds do not count toward Mind Sync.

## Run locally

Use Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 in two windows to play. For other devices, use a reachable server address. Set PORT to change the port.

## Cloudflare deployment

Play at [twinly-sync.pages.dev](https://twinly-sync.pages.dev). Pages serves the Vite build. The /live, /daily and /generated functions forward to one SQLite-backed Durable Object. The object stores daily picks in SQLite and keeps active rooms in memory. Redeploying the lobby can disconnect players. The lobby serves the starter library immediately. A Durable Object alarm starts after the first request and calls FLUX.2 Klein 4B through the AI binding hourly, up to 20 attempts per UTC day. Failed attempts count toward the limit. Quota errors pause generation until UTC midnight. Each saved image has four category-based questions. The lobby retains 500 generated images alongside the 100 starters, recycling the oldest generated slot while protecting the current daily scene. No API token is needed in Pages.

Keep the account on Workers Free to prevent paid AI overages. The account-wide free allowance is shared. Remove the AI binding and redeploy the lobby before upgrading if you want to stop generation.

This is a direct upload. Git pushes alone do not redeploy the site. With Wrangler 4 signed in and the local AI-only token excluded from Wrangler's environment, run these commands from the repository root in PowerShell after installing dependencies. Skip the first command for frontend-only releases.

```powershell
npx wrangler@4 deploy --config wrangler.lobby.jsonc
$env:VITE_CLOUDFLARE = "true"
npm run build
npx wrangler@4 pages deploy dist --project-name twinly-sync --branch main
Remove-Item Env:VITE_CLOUDFLARE
```

Build again without VITE_CLOUDFLARE before serving locally with Node.

## Node production

Run `npm run build`, then `npm start`. Serve the Node app behind HTTPS with WebSocket support. A static file host alone cannot run the rooms. Run one Node process with persistent storage. Matchmaking, presence and rooms live in memory. Restarting clears all three. SQLite stores generated WebPs, job state and today’s anonymous browser IDs, picks and public nicknames. The default database directory is .cache. Set TWINLY_DATA to a persistent private directory outside the web root for production.

## Rounds

Private matches open with five different game types. A 20-round match covers all seven categories, including a two-camera cinema in round seven. Recently played photos may be replaced with fresh scenes.

Mind Sync averages scored rounds equally. Scores compare players with each other, so two similar estimates can score highly even when both miss the target. Pins use distance, timers use the gap relative to the target, and fill levels use the difference in proportions. Pizza cuts compare angle and offset independently of drag direction. Colour, superpower and maze choices require an exact match. Strokes are sampled at equal intervals to compare outlines and size, while obstacle routes compare overlap and length. Trees use the closest pairing across all six permutations. Furniture is paired by item.

## Scene library and optional growth

The seven atlases contain 100 starter images with four prompts each. Each player keeps the most recent 25 scene IDs locally. The deck avoids either player’s recent images and prioritizes fresh additions.

## Optional Cloudflare setup for the Node server

Use only a Workers Free account. On Workers Paid, other usage can exhaust the shared free allowance and cause charges. Twinly cannot verify billing with an inference token. Keep generation disabled if the plan is unknown or changes.

1. Open [Cloudflare Workers AI](https://dash.cloudflare.com/), select your account and use the REST API setup under Workers AI.
2. Copy the Account ID and create a Workers AI token with Workers AI Read and Edit restricted to that account. See [Cloudflare’s guide](https://developers.cloudflare.com/workers-ai/get-started/rest-api/).
3. Set these server environment variables or put them in the ignored project-root .env file. Never use a VITE_ prefix or commit credentials.

```dotenv
TWINLY_AI=cloudflare-free
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_token
```

4. Restart with npm start or npm run dev. Remove TWINLY_AI and restart to disable. The worker only sends server-created scene descriptions to FLUX.1 Schnell with four steps. It crops square results centrally to 3:2. HTTP 429 or error 3036 pauses generation until UTC midnight and retains the job. No fallback provider is configured.

With generation enabled, every ten finished matches of at least five rounds enqueue one job. One worker checks the queue on startup, after enqueueing and every 30 seconds. Pending jobs are capped at 20. The cap is 20 attempts per UTC day including failures, with no monthly cap. Keep Workers Free to avoid overage billing. Other failed and interrupted requests are never retried automatically. The worker validates image dimensions, compresses to WebP, rejects duplicate output hashes and saves four category-based questions. A failed job cannot delay a match.

## Daily leaderboard

One pick per browser cookie per UTC day. All players see the same prompt. After submitting, players see the heatmap, their rank and the top ten. Once two picks exist, crowd sync is 100 times one minus the distance from the mean pin divided by the unit square diagonal, rounded to the nearest integer. Equal scores share rank. Results refresh every 20 seconds. Clearing cookies can bypass this casual limit.

## Checks

Run `npm test` for matchmaking, timers, decks, scoring, leaderboard and image generation checks. To test online play, select SameChoice in two windows. The first waits and the second starts a ten-round match. Selecting different games keeps the windows in separate queues. For a manual match, create a Classic room, join from a second browser, lock one answer and confirm the other browser shows no answer. Finish ten rounds, save the PNG and request a rematch in both windows.
