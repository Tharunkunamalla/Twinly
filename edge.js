import { installMatches } from "./matches.js";
import { dailyHandler } from "./standings.js";
import { edgeArt } from "./edgeArt.js";
import { scenes } from "./catalog.js";

// Pages forwards only the two dynamic endpoints to this shared lobby.
export class TwinlyLobby {
  constructor(ctx, env) {
    const library = scenes.slice();
    this.art = edgeArt(ctx.storage, env.AI, library);
    const clients = new Set();
    this.clients = clients;
    installMatches(
      {
        sockets: { sockets: clients },
        on: (_, connect) => {
          this.connect = connect;
        },
        emit: (event, data) => {
          for (const client of clients) client.emit(event, data);
        },
      },
      library,
    );
    const sql = ctx.storage.sql;
    this.daily = dailyHandler(
      {
        exec: (q) => sql.exec(q),
        prepare: (q) => ({
          run: (...params) => sql.exec(q, ...params),
          get: (...params) => sql.exec(q, ...params).toArray()[0],
          all: (...params) => sql.exec(q, ...params).toArray(),
        }),
      },
      library,
    );
  }
  alarm() {
    return this.art.alarm();
  }
  async fetch(request) {
    this.started ??= this.art.start();
    await this.started;
    const path = new URL(request.url).pathname;
    const image = path.match(/^\/generated\/(\d{3})(?:\.webp)?$/);
    if (image) return this.art.image(Number(image[1]));
    if (
      path === "/live" &&
      request.headers.get("Upgrade")?.toLowerCase() === "websocket"
    )
      return this.upgrade(new URL(request.url).searchParams.get("visitor"));
    if (path !== "/daily" || !["GET", "POST"].includes(request.method))
      return new Response(null, { status: 404 });
    const headers = new Headers();
    let body;
    if (request.method === "POST") {
      if (
        !request.headers.get("content-type")?.startsWith("application/json") ||
        Number(request.headers.get("content-length")) > 1024
      )
        return new Response(null, { status: 400 });
      try {
        body = await request.json();
      } catch {
        return new Response(null, { status: 400 });
      }
    }
    return this.daily(
      {
        method: request.method,
        headers: { cookie: request.headers.get("Cookie") },
        body,
      },
      {
        cookie: (key, value) =>
          headers.set(
            "Set-Cookie",
            key +
              "=" +
              value +
              "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=172800",
          ),
        set: (k, v) => headers.set(k, v),
        sendStatus: (status) => new Response(null, { status, headers }),
        json: (data) => Response.json(data, { headers }),
      },
    );
  }
  upgrade(visitor) {
    const [browser, ws] = Object.values(new WebSocketPair());
    ws.accept();
    const handlers = new Map();
    const socket = {
      handshake: { auth: { visitor } },
      on: (event, fn) => handlers.set(event, fn),
      emit: (event, data) => {
        if (ws.readyState === 1) ws.send(JSON.stringify([event, data]));
      },
    };
    this.clients.add(socket);
    this.connect(socket);
    const close = () => {
      if (this.clients.delete(socket)) handlers.get("disconnect")();
    };
    ws.addEventListener("close", close);
    ws.addEventListener("error", close);
    ws.addEventListener("message", ({ data }) => {
      if (typeof data !== "string" || data.length > 40000)
        return ws.close(1009, "Invalid size");
      let msg;
      try {
        msg = JSON.parse(data);
      } catch {
        return ws.close(1007, "Invalid JSON");
      }
      if (!Array.isArray(msg) || msg.length > 4 || !this.clients.has(socket))
        return;
      const [event, ...args] = msg;
      if (event === "disconnect") return;
      if (event === "roomLength")
        return handlers.get(event)(args[0], (limit) =>
          socket.emit("roomLength", [args[0], limit]),
        );
      handlers.get(event)?.(...args);
    });
    return new Response(null, { status: 101, webSocket: browser });
  }
}
