import sharp from "sharp";
import { createHash } from "node:crypto";
import { settings, prompts } from "./catalog.js";

export async function generate(prompt) {
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    signal: AbortSignal.timeout(150000),
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + process.env.OPENAI_API_KEY,
    },
    body: JSON.stringify({
      model: process.env.TWINLY_MODEL || "gpt-image-2.6-flare",
      size: "1536x1024",
      quality: "low",
      n: 1,
      prompt,
    }),
  });
  if (!res.ok) throw Error("Image provider HTTP " + res.status);
  return Buffer.from((await res.json()).data[0].b64_json, "base64");
}
export function growth(db, library, options = {}) {
  const render = options.render || generate;
  const enabled =
    options.enabled ??
    (process.env.TWINLY_AI === "1" && !!process.env.OPENAI_API_KEY);
  const monthly =
    options.monthly ?? Number(process.env.TWINLY_MONTHLY_ATTEMPTS || 40);
  db.exec(`
 CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY, state TEXT, started TEXT);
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
          "A landscape game photograph of a " +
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
        if (width < 720 || height < 480 || Math.abs(width / height - 1.5) > 0.1)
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
