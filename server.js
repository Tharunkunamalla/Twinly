import express from "express";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { Server } from "socket.io";
import { deck, score, valid, counts } from "./game.js";
const app = express(),
  http = createServer(app),
  io = new Server(http, { maxHttpBufferSize: 40000 });
let daily;
app.all("/daily", express.json({ limit: "1kb" }), (req, res) => {
  const day = Math.floor(Date.now() / 86400000);
  if (daily?.day !== day) daily = { day, total: 0, bins: Array(216).fill(0) };
  if (req.method === "POST") {
    const { answer, day: played } = req.body || {};
    if (day !== played || !valid(0, answer)) return res.sendStatus(400);
    if (!req.headers.cookie?.split("; ").includes("played=" + day)) {
      const [x, y] = answer;
      daily.bins[
        Math.min(17, Math.floor(18 * x)) + 18 * Math.min(11, Math.floor(12 * y))
      ]++;
      daily.total++;
      res.cookie("played", String(day), {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 86400000,
      });
    }
  }
  res.set("Cache-Control", "no-store").json(daily);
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
const rooms = new Map();
function send(r) {
  r.players.forEach((p, i) =>
    p.socket.emit("state", {
      code: r.code,
      me: i,
      names: r.players.map((x) => x.name),
      limit: r.limit,
      phase: r.phase,
      round: r.round,
      challenge: r.challenge,
      locked: r.players.map((x) => x.answer !== undefined),
      answers:
        r.phase === "reveal" ? r.players.map((x) => x.answer) : undefined,
      scores: r.scores,
      ready: r.players.map((x) => x.ready),
    }),
  );
}
function next(r) {
  if (!r.pool.length) r.pool = deck(r.players.flatMap((p) => p.recent));
  r.challenge =
    r.round === 6
      ? {
          m: 0,
          advanced: true,
          q: "Which seat would you choose for movie night?",
        }
      : r.pool.shift();
  r.phase = "play";
  r.round++;
  for (const p of r.players) {
    delete p.answer;
    p.ready = false;
  }
  send(r);
}
io.on("connection", (socket) => {
  let room, player;
  const fail = (s) => socket.emit("problem", s);
  socket.on("enter", (data) => {
    if (room || !data) return;
    const { name, code, type, recent } = data;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 18 ||
      !Array.isArray(recent)
    )
      return fail("Check your nickname.");
    if (code) {
      const r = rooms.get(code);
      if (!r || r.players.length !== 1)
        return fail(
          "Room unavailable. Check the code or ask for a fresh link.",
        );
      room = r;
    } else {
      if (!Number.isInteger(type) || counts[type] === undefined)
        return fail("Choose a game length.");
      let id;
      do {
        id = randomBytes(3).toString("hex").toUpperCase();
      } while (rooms.has(id));
      room = {
        code: id,
        players: [],
        limit: counts[type],
        phase: "lobby",
        round: 0,
        scores: [],
        pool: [],
      };
      rooms.set(id, room);
    }
    player = {
      socket,
      name: name.trim(),
      recent: recent.slice(0, 2),
      ready: false,
      detach: () => {
        room = null;
      },
    };
    room.players.push(player);
    if (room.players.length === 2) next(room);
    else send(room);
  });
  socket.on("answer", (round, a) => {
    if (
      room?.phase !== "play" ||
      room.round !== round ||
      player.answer !== undefined ||
      !valid(room.challenge.m, a)
    )
      return;
    player.answer = a;
    if (room.players.every((p) => p.answer !== undefined)) {
      room.phase = "reveal";
      const m = room.challenge.m;
      room.scores.push({
        m,
        value: score(m, ...room.players.map((p) => p.answer)),
      });
    }
    send(room);
  });
  socket.on("ready", (round) => {
    if (
      !room ||
      round !== room.round ||
      !["reveal", "result"].includes(room.phase) ||
      player.ready
    )
      return;
    player.ready = true;
    if (!room.players.every((p) => p.ready)) return send(room);
    if (room.phase === "result") {
      room.round = 0;
      room.scores = [];
      room.pool = [];
    } else if (room.round === room.limit) return finish();
    next(room);
  });
  function finish() {
    room.phase = "result";
    room.players.forEach((p) => (p.ready = false));
    send(room);
  }
  socket.on("finish", () => {
    if (room?.phase === "reveal" && !room.limit) finish();
  });
  function leave() {
    if (!room) return;
    rooms.delete(room.code);
    for (const p of room.players)
      if (p !== player) {
        p.detach();
        p.socket.emit("ended");
      }
    room = null;
  }
  socket.on("leave", () => {
    leave();
    socket.emit("ended", true);
  });
  socket.on("disconnect", leave);
});
http.listen(process.env.PORT || 3000, () => console.log("Twinly ready"));
