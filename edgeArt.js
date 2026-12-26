import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { settings, prompts } from "./catalog.js";

const dayMs = 86400000;
const limit = 20;
const capacity = 500;
const choose = (values) => values[Math.floor(Math.random() * values.length)];

export async function renderScene(ai, category) {
  const place = choose(settings[category]);
  const name =
    choose([
      "sunlit",
      "lantern-lit",
      "misty",
      "festive",
      "autumn",
      "moonlit",
      "rainy",
      "snowy",
    ]) +
    " " +
    place;
  const form = new FormData();
  form.set(
    "prompt",
    "Wide landscape photograph of a " +
      name +
      ", " +
      choose([
        "from a balcony",
        "viewed from the entrance",
        "high angle",
        "from a staircase",
      ]) +
      ". Several distinct landmarks, paths, hiding spots and an interesting foreground. Detailed natural lighting, no lettering, no borders, no collage.",
  );
  form.set("width", "960");
  form.set("height", "640");
  const input = new Response(form);
  const result = await ai.run("@cf/black-forest-labs/flux-2-klein-4b", {
    multipart: {
      body: input.body,
      contentType: input.headers.get("content-type"),
    },
  });
  const bytes = Buffer.from(result.image, "base64");
  const mime =
    bytes[0] === 255 && bytes[1] === 216
      ? "image/jpeg"
      : bytes.readUInt32BE(0) === 0x89504e47
        ? "image/png"
        : bytes.toString("ascii", 8, 12) === "WEBP"
          ? "image/webp"
          : null;
  if (!mime || bytes.length < 4096 || bytes.length > 1200000)
    throw Error("Unexpected image format or size: " + bytes.length);
  return {
    questions: prompts(name, category),
    bytes,
    mime,
    hash: createHash("sha256").update(bytes).digest("hex"),
  };
}

export function edgeArt(storage, ai, library) {
  const sql = storage.sql;
  sql.exec(`CREATE TABLE IF NOT EXISTS generation(day INTEGER PRIMARY KEY, attempts INTEGER DEFAULT 0, paused INTEGER DEFAULT 0, status TEXT);
 CREATE TABLE IF NOT EXISTS images(id INTEGER PRIMARY KEY, created INTEGER, hash TEXT UNIQUE, mime TEXT, questions TEXT, bytes BLOB)`);
  for (const row of sql.exec("SELECT id,questions FROM images ORDER BY id"))
    library[row.id] = JSON.parse(row.questions);
  return {
    async start() {
      if (ai && (await storage.getAlarm()) === null)
        await storage.setAlarm(Date.now() + 1000);
    },
    image(id) {
      const [row] = sql.exec("SELECT bytes,mime FROM images WHERE id=?", id);
      return row
        ? new Response(row.bytes, {
            headers: {
              "Content-Type": row.mime,
              "Cache-Control": "public, max-age=3600",
            },
          })
        : new Response(null, { status: 404 });
    },
    async alarm() {
      if (!ai) return;
      const now = Date.now(),
        day = Math.floor(now / dayMs),
        midnight = (day + 1) * dayMs;
      sql.exec("INSERT OR IGNORE INTO generation(day) VALUES(?)", day);
      // Reserve an attempt before any inference, even if the object restarts.
      const [job] = sql.exec(
        "UPDATE generation SET attempts=attempts+1,status='running' WHERE day=? AND attempts<? AND paused=0 RETURNING attempts",
        day,
        limit,
      );
      await storage.setAlarm(
        !job || job.attempts === limit
          ? midnight + 5000
          : Math.min(midnight + 5000, now + 3600000),
      );
      if (!job || Math.floor(Date.now() / dayMs) !== day) return;
      try {
        const art = await renderScene(
          ai,
          (day * limit + job.attempts) % settings.length,
        );
        // Recycle the oldest slot, protecting the current daily challenge.
        const id =
          library.length < 100 + capacity
            ? library.length
            : sql
                .exec(
                  "SELECT id FROM images WHERE id NOT IN (SELECT scene FROM schedule WHERE day>=?) ORDER BY created LIMIT 1",
                  day,
                )
                .one().id;
        sql.exec(
          "INSERT INTO images VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET created=excluded.created,hash=excluded.hash,mime=excluded.mime,questions=excluded.questions,bytes=excluded.bytes",
          id,
          now,
          art.hash,
          art.mime,
          JSON.stringify(art.questions),
          art.bytes,
        );
        library[id] = art.questions;
        sql.exec("UPDATE generation SET status='saved' WHERE day=?", day);
      } catch (error) {
        const paused = /3036|429|quota|neurons|rate limit/i.test(error.message);
        sql.exec(
          "UPDATE generation SET status=?,paused=? WHERE day=?",
          paused ? "quota" : "failed",
          Number(paused),
          day,
        );
        if (paused) await storage.setAlarm(midnight + 5000);
        console.warn("Generation failed", error.message);
      }
    },
  };
}
