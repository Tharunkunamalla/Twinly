import express from "express";
import { createServer } from "node:http";
import { installMatches } from "./matches.js";
import { Server } from "socket.io";
const app = express(),
  http = createServer(app),
  io = new Server(http, { maxHttpBufferSize: 40000 });
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { dailyHandler } from "./standings.js";
import { growth } from "./growth.js";
import { scenes } from "./catalog.js";
const dir = process.env.TWINLY_DATA || ".cache";
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(join(dir, "twinly.sqlite"));
db.exec("PRAGMA journal_mode=WAL");
const library = scenes.slice();
const queue = growth(db, library);
app.use("/daily", express.json({ limit: "1kb" }), dailyHandler(db, library));
app.get("/generated/:id.webp", (req, res) => {
  const image = queue.image(Number(req.params.id));
  if (!image) return res.sendStatus(404);
  res.type("image/webp").send(Buffer.from(image));
});
if (process.argv.includes("--dev")) {
  const vite = await import("vite");
  app.use(
    (
      await vite.createServer({
        server: { middlewareMode: true, hmr: { server: http } },
      })
    ).middlewares,
  );
} else app.use(express.static("dist"));
installMatches(io,library,queue);
export { http, io, db };
http.listen(process.env.PORT || 3000, () => console.log("Twinly ready"));
