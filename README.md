# Twinly

A two-player browser game about shared instincts. Create a room, share the link and answer independently. Both players must lock in before the server sends either answer.

## Run locally

Use Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 in two windows to play. For other devices, use a reachable server address. Set PORT to change the port.

## Production

Run `npm run build`, then `npm start`. Serve the Node app behind HTTPS with WebSocket support. A static file host alone cannot run the rooms. Run one Node process with persistent storage. Restarting ends active rooms. SQLite stores generated WebPs, job state and today’s anonymous browser IDs, picks and public nicknames. The default database directory is .cache. Set TWINLY_DATA to a persistent private directory outside the web root for production.

## Rounds

Choose 5, 10, 20 or endless rounds. Quick matches open with five different game types. Deep Sync covers all seven categories, including a two-camera cinema in round seven. Recently played photos may be replaced with fresh scenes.

Mind Sync averages round scores equally. Scores compare players with each other, so two similar estimates can score highly even when both miss the target. Pins use distance, timers use the gap relative to the target, and fill levels use the difference in proportions. Pizza cuts compare angle and offset independently of drag direction. Colour, superpower and maze choices require an exact match. Strokes are sampled at equal intervals to compare outlines and size, while obstacle routes compare overlap and length. Trees use the closest pairing across all six permutations. Furniture is paired by item.

## Scene library and optional growth

The seven atlases contain 100 starter images with four prompts each. Each player keeps the most recent 25 scene IDs locally. The deck avoids either player’s recent images and prioritizes fresh additions.

To enable paid image generation, configure OPENAI_API_KEY as a server secret and set TWINLY_AI=1, then restart. Never put the key in frontend code. TWINLY_MODEL defaults to gpt-image-2.6-flare. The worker sends only server-created scene descriptions. No player content goes to the provider.

With generation enabled, every ten finished matches of at least five rounds enqueue one job. One worker checks the queue on startup, after enqueueing and every 30 seconds. Pending jobs are capped at 20. The daily cap is 20 attempts UTC and TWINLY_MONTHLY_ATTEMPTS defaults to 40. These count requests, including failures, and do not guarantee a dollar ceiling. Failed and interrupted requests are never retried automatically. The worker validates image dimensions, compresses to WebP, rejects duplicate output hashes and saves four category-based questions. A failed job cannot delay a match.

## Daily leaderboard

One pick per browser cookie per UTC day. All players see the same prompt. After submitting, players see the heatmap, their rank and the top ten. Once two picks exist, crowd sync is 100 times one minus the distance from the mean pin divided by the unit square diagonal, rounded to the nearest integer. Equal scores share rank. Results refresh every 20 seconds. Clearing cookies can bypass this casual limit.

## Checks

Run `npm test` for deck and scoring checks. For a manual match, create a Classic room, join from a second browser, lock one answer and confirm the other browser shows no answer. Finish ten rounds, save the PNG and request a rematch in both windows.
