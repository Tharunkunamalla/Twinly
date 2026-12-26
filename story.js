import { mascotTexture } from "./Sky";

const display = '"Bricolage Grotesque Variable", sans-serif';
const body = '"DM Sans Variable", sans-serif';
const ink = "#221739";

export async function storyCard({ names, title, total, rows, played, rounds }) {
  const [duo] = await Promise.all([
    mascotTexture(),
    document.fonts.load("800 64px " + display),
    document.fonts.load("700 36px " + body),
    document.fonts.load('48px "Archivo Black"'),
  ]);
  if (!duo) throw new Error("Could not load mascots");
  const card = document.createElement("canvas");
  card.width = 1080;
  card.height = 1920;
  const ctx = card.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  function box(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function text(
    value,
    x,
    y,
    font,
    color = "white",
    align = "center",
    max = 900,
  ) {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y, max);
  }
  function star(x, y, r, color) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fillStyle = color;
    ctx.fill();
  }
  const bg = ctx.createLinearGradient(0, 0, 700, 1920);
  bg.addColorStop(0, "#5123c8");
  bg.addColorStop(0.32, "#8044ff");
  bg.addColorStop(1, "#381899");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);
  for (let x = 20; x < 1080; x += 40)
    for (let y = 20; y < 1920; y += 40) box(x, y, 4, 4, 2, "#ffffff25");
  // Keep the main content clear of story controls at both ends.
  text("TWINLY", 540, 206, '50px "Archivo Black"');
  const compact = rows.length > 4;
  const size = compact ? 318 : 380,
    cy = compact ? 424 : 468;
  ctx.save();
  ctx.strokeStyle = "#ffffff66";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 13]);
  ctx.beginPath();
  ctx.ellipse(540, cy, 480, 105, -0.21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowColor = "#27035570";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 20;
  ctx.drawImage(duo, 540 - size, cy - size / 2, size * 2, size);
  ctx.restore();
  star(153, cy - 95, 48, "#ffba54");
  star(206, cy - 136, 18, "white");
  star(938, cy + 60, 42, "white");
  star(887, cy + 105, 22, "#ffab48");
  const baseline = cy + size / 2 + 56;
  text(names, 540, baseline, "700 48px " + body);
  text(total + "%", 540, baseline + 161, "800 258px " + display);
  text("M I N D   S Y N C", 540, baseline + 295, "700 32px " + body);
  ctx.save();
  ctx.translate(540, baseline + 410);
  ctx.rotate(-0.047);
  const titleFont = "800 52px " + display;
  ctx.font = titleFont;
  const width = Math.min(926, ctx.measureText(title).width + 110);
  box(-width / 2, -51, width, 102, 51, "#ff9d52");
  text(title, 0, 0, titleFont, ink, "center", width - 72);
  ctx.restore();
  const y = baseline + 530;
  const step = Math.min(76, Math.floor((1660 - y - 138) / rows.length));
  const height = 138 + rows.length * step;
  box(76, y, 928, height, 48, "#fff");
  text("Match results", 132, y + 63, "800 45px " + display, ink, "left");
  text(
    played + " of " + rounds + " scored",
    946,
    y + 64,
    "600 30px " + body,
    "#685e7b",
    "right",
    375,
  );
  box(132, y + 106, 814, 2, 1, "#e7e0f4");
  const bar = ctx.createLinearGradient(442, 0, 814, 0);
  bar.addColorStop(0, "#6533e3");
  bar.addColorStop(1, "#ac7bff");
  rows.forEach(([name, score], i) => {
    const line = y + 120 + step * (i + 0.5);
    text(name, 132, line, "700 33px " + body, ink, "left", 275);
    box(442, line - 10, 372, 20, 10, "#ede7ff");
    if (score) box(442, line - 10, (372 * score) / 100, 20, 10, bar);
    text(score + "%", 946, line, "800 36px " + display, ink, "right");
  });
  text(
    "Two minds. One game. In sync?",
    540,
    y + height + 78,
    "700 36px " + display,
    "#efe7ff",
  );
  return new Promise((resolve, reject) =>
    card.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("PNG export failed"))),
      "image/png",
    ),
  );
}
