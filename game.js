export const modes = [
  "SameSpot",
  "SameShade",
  "SameTime",
  "SameThought",
  "SameDraw",
  "SameNumber",
];
export const lengths = ["Quick Match", "Classic", "Deep Sync", "Endless"];
export const counts = [5, 10, 20, 0];
export const scenes = [
  [
    "You lost your friend. Where would you wait?",
    "Where would you buy a snack?",
    "Where would you take a photo?",
    "Where would you leave a suitcase?",
  ],
  [
    "Which seat would you pick?",
    "Where would you sit on a first date?",
    "Where would you hide from a zombie?",
    "Where would you look for a lost wallet?",
  ],
  [
    "Where would you build a shelter?",
    "Where would you bury treasure?",
    "Where would you land a boat?",
    "Where would you watch the sunset?",
  ],
  [
    "Where would you hide a secret letter?",
    "Where would a cat take a nap?",
    "Where would you keep your favourite possession?",
    "Where would you put a new lamp?",
  ],
];
const questions = [
  scenes.flat(),
  [
    "happiness",
    "a Sunday morning",
    "your friendship",
    "nostalgia",
    "adventure",
    "midnight",
  ].map((s) => "What colour feels like " + s + "?"),
  [10, 5, 7, 12, 8, 6].map(
    (s) => "Stop when you think " + s + " seconds have passed.",
  ),
  [
    "fruit",
    "country",
    "animal",
    "pizza topping",
    "superpower",
    "flower",
    "sport",
    "planet",
  ].map((s) => "Name a " + s + " without overthinking it."),
  ["circle", "heart", "star", "triangle", "smiley face", "square"].map(
    (s) => "Draw a " + s + " anywhere on the canvas.",
  ),
  [
    "Pick a number from 1 to 100.",
    "What’s the luckiest number under 101?",
    "Choose an age from 1 to 100.",
    "Pick a number that feels expensive, up to 100.",
    "Pick a number you would wear on a jersey (1–100).",
  ],
];
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export function deck(recent = []) {
  const pools = questions.map((q) => shuffle(q.map((_, i) => i)));
  pools[0] = shuffle([0, 1, 2, 3]).flatMap((k) =>
    shuffle([0, 1, 2, 3])
      .sort((a, b) => Number(recent.includes(a)) - Number(recent.includes(b)))
      .map((i) => pools[0].filter((v) => Math.floor(v / 4) === i)[k]),
  );
  return Array.from({ length: 5 }, (_, k) =>
    shuffle([0, 1, 2, 3, 4, 5]).map((m) => {
      const i = pools[m][k];
      return {
        m,
        q: questions[m][i],
        scene: m === 0 ? Math.floor(i / 4) : null,
      };
    }),
  ).flat();
}
const point = (p) =>
  Array.isArray(p) &&
  p.length === 2 &&
  p.every((n) => Number.isFinite(n) && n >= 0 && n <= 1);
export function valid(m, a) {
  return [
    point,
    (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v),
    (v) => Number.isFinite(v) && v >= 0 && v <= 600,
    (v) => typeof v === "string" && v.trim().length > 0 && v.length <= 48,
    (v) =>
      Array.isArray(v) && v.length > 1 && v.length <= 500 && v.every(point),
    (v) => Number.isInteger(v) && v >= 1 && v <= 100,
  ][m](a);
}
const distance = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
const rgb = (v) =>
  v
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
function gap(a, b) {
  return (
    a.reduce((sum, p) => sum + Math.min(...b.map((q) => distance(p, q))), 0) /
    a.length
  );
}
export function score(m, a, b) {
  const d = [
    () => distance(a, b) / Math.SQRT2,
    () => Math.hypot(...rgb(a).map((n, i) => n - rgb(b)[i])) / 442,
    () => Math.abs(a - b) / 5,
    () => Number(a.trim().toLowerCase() !== b.trim().toLowerCase()),
    () => gap(a, b) + gap(b, a),
    () => Math.abs(a - b) / 99,
  ][m]();
  return Math.max(0, Math.round(100 * (1 - d)));
}
