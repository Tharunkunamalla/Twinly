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

Run `npm run build`, then `npm start`. Serve the Node app behind HTTPS with WebSocket support. A static file host alone cannot run the rooms. Use a single process because rooms and the daily UTC heatmap live in memory. Restarting clears them. Leaving or disconnecting ends a room. Nicknames, recent scenes and daily picks stay in browser storage.

## Rounds

Each shuffled cycle includes location, colour, timing, word, drawing and number prompts. Choose 5, 10, 20 or endless rounds. Round seven uses two camera views of the same cinema. Scoring compares normalized coordinates, RGB distance, elapsed time, trimmed case-insensitive words, nearest points along drawn paths or numeric distance. The final score averages all rounds for entertainment.

Four local photographic scenes support 16 spatial prompts. No AI service, background generation, account system or persistent database is configured.

## Checks

Run `npm test` for deck and scoring checks. For a manual match, create a Classic room, join from a second browser, lock one answer and confirm the other browser shows no answer. Finish ten rounds, save the PNG and request a rematch in both windows.
