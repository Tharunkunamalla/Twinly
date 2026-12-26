import sharp from "sharp";
import { createHash } from "node:crypto";
import { settings, prompts } from "./catalog.js";

export function configured(env = process.env) {
  return (
    env.TWINLY_AI === "cloudflare-free" &&
    /^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || "") &&
    !!env.CLOUDFLARE_API_TOKEN?.trim()
  );
}
export async function generate(prompt, env = process.env, request = fetch) {
  if (!configured(env)) throw Error("Workers Free configuration missing");
  const url =
    "https://api.cloudflare.com/client/v4/accounts/" +
    env.CLOUDFLARE_ACCOUNT_ID +
    "/ai/run/@cf/black-forest-labs/flux-1-schnell";
  const res = await request(url, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(150000),
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + env.CLOUDFLARE_API_TOKEN.trim(),
    },
    body: JSON.stringify({ prompt, steps: 4 }),
  });
  const data = await res.json().catch(() => null);
  if (
    res.status === 429 ||
    data?.errors?.some((e) => Number(e.code) === 3036)
  ) {
    throw Object.assign(Error("Workers AI paused until UTC midnight"), {
      quota: true,
    });
  }
  if (!res.ok || !data?.success || typeof data.result?.image !== "string")
    throw Error("Workers AI invalid response (HTTP " + res.status + ")");
  return Buffer.from(data.result.image, "base64");
}
export function growth(db, library, options = {}) {
  const render = options.render || generate;
  const enabled = options.enabled ?? configured();
  const monthly =
    options.monthly ?? Number(process.env.TWINLY_MONTHLY_ATTEMPTS || 40);
  db.exec(`
 CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY, state TEXT, started TEXT);
 CREATE TABLE IF NOT EXISTS pauses(day TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS progress(n INTEGER);
 INSERT INTO progress SELECT 0 WHERE NOT EXISTS(SELECT 1 FROM progress);
 CREATE TABLE IF NOT EXISTS art(id INTEGER PRIMARY KEY, hash TEXT UNIQUE, image BLOB, questions TEXT);
 UPDATE jobs SET state='interrupted' WHERE state='working';
 `);
  for (const row of db
    .prepare("SELECT id,questions FROM art ORDER BY id")
    .all())
    library[row.id] = JSON.parse(row.questions);
  let busy = false;
  async function work() {
    if (!enabled || busy) return;
    busy = true;
    try {
      const job = db
        .prepare("SELECT id FROM jobs WHERE state='queued' ORDER BY id LIMIT 1")
        .get();
      if (!job) return;
      const date = new Date().toISOString().slice(0, 10);
      if (db.prepare("SELECT day FROM pauses WHERE day=?").get(date)) return;
      const attempts = (prefix) =>
        db
          .prepare("SELECT count(*) AS n FROM jobs WHERE started LIKE ?")
          .get(prefix + "%").n;
      if (attempts(date) >= 20 || !(attempts(date.slice(0, 7)) < monthly))
        return;
      db.prepare("UPDATE jobs SET state='working',started=? WHERE id=?").run(
        date,
        job.id,
      );
      try {
        const category = (job.id - 1) % settings.length;
        const choose = (a) => a[Math.floor(Math.random() * a.length)];
        const place = choose(settings[category]);
        const name =
          choose([
            "misty",
            "sunlit",
            "moonlit",
            "rainy",
            "festive",
            "autumn",
            "snowy",
            "lantern-lit",
          ]) +
          " " +
          place;
        const questions = prompts(name, category);
        const raw = await render(
          "A wide game photograph with key landmarks framed in the central horizontal two thirds, depicting a " +
            name +
            ", " +
            choose([
              "from a balcony",
              "high angle",
              "wide establishing view",
              "from a staircase",
            ]) +
            ". Include several separate recognizable landmarks, hiding places, paths and a central feature. Detailed natural lighting. No lettering, borders or collage.",
        );
        const image = sharp(raw, { limitInputPixels: 16000000 });
        const { width, height } = await image.metadata();
        if (width < 720 || height < 480 || width < height || width > height * 2)
          throw Error("Invalid dimensions");
        const bytes = await image
          .resize(960, 640)
          .webp({ quality: 80 })
          .toBuffer();
        const hash = createHash("sha256").update(bytes).digest("hex");
        const id = library.length;
        db.prepare("INSERT INTO art VALUES(?,?,?,?)").run(
          id,
          hash,
          bytes,
          JSON.stringify(questions),
        );
        library.push(questions);
        db.prepare("UPDATE jobs SET state='done' WHERE id=?").run(job.id);
      } catch (e) {
        if (e.quota) {
          db.prepare("INSERT OR IGNORE INTO pauses VALUES(?)").run(date);
          db.prepare("UPDATE jobs SET state='queued' WHERE id=?").run(job.id);
          return;
        }
        db.prepare("UPDATE jobs SET state='failed' WHERE id=?").run(job.id);
        console.warn("Twinly skipped image job", job.id, e.message);
      }
    } finally {
      busy = false;
    }
  }
  const tick = () =>
    work().catch((e) => console.error("Image worker:", e.message));
  if (enabled) {
    setImmediate(tick);
    setInterval(tick, 30000).unref();
  }
  return {
    complete() {
      if (!enabled) return;
      const { n } = db.prepare("UPDATE progress SET n=n+1 RETURNING n").get();
      if (n % 10 === 0) {
        db.exec(
          "INSERT INTO jobs(state) SELECT 'queued' WHERE (SELECT count(*) FROM jobs WHERE state='queued')<20",
        );
        setImmediate(tick);
      }
    },
    work,
    image(id) {
      return db.prepare("SELECT image FROM art WHERE id=?").get(id)?.image;
    },
  };
}
