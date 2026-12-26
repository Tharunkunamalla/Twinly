import { scenes } from "./catalog.js";
export const modes = [
  "SameSpot",
  "SameChoice",
  "SameTime",
  "SameRoute",
  "SameDraw",
  "SameLayout",
  "SameEstimate",
];
export const lengths = [
  "Quick Match",
  "Classic",
  "Extended",
  "Deep Sync",
  "Endless",
];
export const counts = [5, 10, 15, 20, 0];
export const palette = [
  "#ff4242",
  "#fb922a",
  "#ffda40",
  "#29ad77",
  "#3587ef",
  "#8d48e5",
  "#ef63ad",
  "#353145",
];
export const rocks = [
  [175, 180, 57],
  [301, 274, 66],
  [421, 153, 64],
];
export const routes = [
  [
    [40, 200],
    [100, 200],
    [100, 60],
    [340, 60],
    [340, 120],
    [560, 120],
  ],
  [
    [40, 200],
    [100, 200],
    [220, 200],
    [220, 135],
    [290, 135],
    [290, 200],
    [560, 200],
  ],
  [
    [40, 200],
    [100, 200],
    [100, 300],
    [360, 300],
    [360, 345],
    [560, 345],
  ],
];
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export function deck(recent = [], library = scenes, mode = -1) {
  const ids = shuffle(library.map((_, i) => i)).filter(
    (i) => !recent.includes(i) && i !== 3,
  );
  const fresh = ids.find((i) => i >= 100 && i >= library.length - 5);
  if (fresh !== undefined) ids.unshift(...ids.splice(ids.indexOf(fresh), 1));
  const spot = () => {
    const scene = ids.shift();
    return {
      m: 0,
      kind: "spot",
      scene,
      q: library[scene][Math.floor(Math.random() * 4)],
    };
  };
  const draw = (shape) => ({
    m: 4,
    kind: "draw",
    q: "Draw a " + shape + " anywhere on the canvas.",
  });
  const timer = (target) => ({
    m: 2,
    kind: "time",
    target,
    q: "Stop the hidden clock after " + target + " seconds.",
  });
  const shade = (word) => ({
    m: 1,
    kind: "shade",
    q: "Which colour feels like " + word + "?",
    options: [
      "Red",
      "Orange",
      "Yellow",
      "Green",
      "Blue",
      "Purple",
      "Pink",
      "Charcoal",
    ],
  });
  const choice = (q, options) => ({ m: 1, kind: "choice", q, options });
  const water = (target) => ({
    m: 6,
    kind: "glass",
    target,
    q:
      "Fill the glass " +
      { 0.5: "halfway", 0.25: "one quarter full", 0.75: "three quarters full" }[
        target
      ] +
      ".",
  });
  // Public single-game matches draw ten variations of the same mechanic.
  if (mode === 0) return Array.from({ length: 10 }, spot);
  if (mode === 1)
    return shuffle([
      ...["adventure", "calm", "luck", "mystery", "speed"].map(shade),
      choice("Which superpower would you pick?", [
        "Flight",
        "Invisibility",
        "Teleportation",
        "Super strength",
      ]),
      choice("Where would you camp?", ["Lake", "Forest", "Beach", "Mountain"]),
      choice("Which snack would you share?", [
        "Popcorn",
        "Chips",
        "Cookies",
        "Fruit",
      ]),
      choice("Which planet would you visit?", [
        "Mars",
        "Venus",
        "Saturn",
        "Neptune",
      ]),
      choice("Pick a travel companion.", ["Dog", "Cat", "Parrot", "Robot"]),
    ]);
  if (mode === 2) return shuffle([3, 4, 5, 6, 7, 8, 9, 10, 12, 15]).map(timer);
  if (mode === 3)
    return shuffle([
      { m: 3, kind: "maze", q: "Which escape route would you take?" },
      ...Array.from({ length: 9 }, (_, i) => ({
        m: 3,
        kind: "path",
        q: "Draw a path from A to B around the rocks.",
        rocks: rocks.map(([x, , radius], j) => [
          x,
          [110, 200, 290][
            j === 0
              ? i % 3
              : j === 1
                ? Math.floor(i / 3)
                : (i + Math.floor(i / 3)) % 3
          ],
          radius - 10,
        ]),
      })),
    ]);
  if (mode === 4)
    return shuffle(
      [
        "triangle",
        "square",
        "circle",
        "spiral",
        "star",
        "heart",
        "diamond",
        "moon",
        "flower",
      ]
        .map(draw)
        .concat({
          m: 4,
          kind: "mirror",
          q: "Draw the missing half of the butterfly.",
        }),
    );
  if (mode === 5)
    return shuffle([
      ...[
        "in a row",
        "for a shady picnic",
        "along the garden edge",
        "in a triangle",
        "as far apart as possible",
      ].map((goal) => ({
        m: 5,
        kind: "trees",
        q: "Plant three trees " + goal + ".",
      })),
      ...[
        "for reading",
        "to leave the centre open",
        "for a cosy corner",
        "along one wall",
        "to spread everything out",
      ].map((goal) => ({
        m: 5,
        kind: "room",
        q: "Arrange the furniture " + goal + ".",
      })),
    ]);
  if (mode === 6)
    return shuffle([
      { m: 6, kind: "pizza", q: "Cut the pizza into two equal halves." },
      { m: 6, kind: "center", q: "Place a dot at the exact centre." },
      ...[15, 25, 33, 40, 50, 65, 75, 90].map((n) => ({
        m: 6,
        kind: "glass",
        target: n / 100,
        q: "Fill the glass to " + n + "%.",
      })),
    ]);
  const key = {
    m: 0,
    kind: "spot",
    scene: 3,
    q: "Where would you hide a key in this bedroom?",
  };
  const shapes = shuffle(["triangle", "circle"]);
  const core = [
    [
      spot(),
      draw(shapes[0]),
      { m: 6, kind: "pizza", q: "Cut the pizza into two equal halves." },
      { m: 5, kind: "trees", q: "Plant three trees in the garden." },
      { m: 3, kind: "path", q: "Draw a path from A to B around the rocks." },
    ],
    [
      timer(10),
      water(0.5),
      { m: 4, kind: "mirror", q: "Draw the missing half of the butterfly." },
      choice("Which superpower would you pick?", [
        "Flight",
        "Invisibility",
        "Teleportation",
        "Super strength",
      ]),
      { m: 3, kind: "maze", q: "Which escape route would you take?" },
    ],
    [
      draw(shapes[1]),
      { m: 6, kind: "center", q: "Place a dot at the exact centre." },
      { m: 5, kind: "room", q: "Arrange the furniture in this room." },
      shade("adventure"),
      recent.includes(3) ? spot() : key,
    ],
  ];
  const rest = [
    ...Array.from({ length: 4 }, spot),
    ...["star", "square", "heart", "spiral"].map(draw),
    timer(5),
    timer(8),
    timer(12),
    water(0.25),
    water(0.75),
    shade("calm"),
    choice("Which tool would you take camping?", [
      "Compass",
      "Torch",
      "Rope",
      "Knife",
    ]),
  ];
  // Keep the first photo fresh while varying which challenges appear in short matches.
  const first = core[0][0];
  const pool = shuffle(core.flat().filter((c) => c !== first));
  const quick = [first];
  for (const c of pool) {
    if (quick.length === 5) break;
    if (!quick.some((v) => v.m === c.m)) quick.push(c);
  }
  return [
    ...shuffle(quick),
    ...pool.filter((c) => !quick.includes(c)),
    ...shuffle(rest),
  ];
}
const point = (p) =>
  Array.isArray(p) &&
  p.length === 2 &&
  p.every((n) => Number.isFinite(n) && n >= 0 && n <= 1);
const dist = ([x, y], [u, v]) => Math.hypot((x - u) * 1.5, y - v);
const px = ([x, y]) => [600 * x, 400 * y];
export function clearPath(line, obstacles = rocks) {
  return line.slice(1).every((v, i) => {
    const [x, y] = px(line[i]),
      [u, w] = px(v),
      dx = u - x,
      dy = w - y;
    return obstacles.every(([h, k, r]) => {
      const t = Math.max(
        0,
        Math.min(1, ((h - x) * dx + (k - y) * dy) / (dx * dx + dy * dy || 1)),
      );
      return Math.hypot(x + t * dx - h, y + t * dy - k) > r;
    });
  });
}
export function valid(c, a) {
  if (c === 0) return point(a);
  if (!c) return false;
  const line =
    Array.isArray(a) && a.length >= 2 && a.length <= 500 && a.every(point);
  switch (c.kind) {
    case "seat":
      return (
        point(a) && Number.isInteger(a[0] * 7) && Number.isInteger(a[1] * 4)
      );
    case "spot":
    case "center":
      return point(a);
    case "time":
      return Number.isFinite(a) && a > 0 && a <= 600;
    case "choice":
    case "shade":
    case "maze":
      return Number.isInteger(a) && a >= 0 && a < (c.options?.length ?? 3);
    case "glass":
      return Number.isFinite(a) && a >= 0 && a <= 1;
    case "room":
    case "trees":
      return (
        line &&
        a.length === 3 &&
        a.every(
          ([x, y], i) =>
            x >= 0.075 &&
            x <= 0.925 &&
            y >= 0.12 &&
            y <= 0.88 &&
            a.slice(i + 1).every((p) => dist(p, [x, y]) > 0.19),
        )
      );
    case "path":
      return (
        line &&
        dist(a[0], [0.08, 0.5]) < 0.09 &&
        dist(a.at(-1), [0.92, 0.5]) < 0.09 &&
        clearPath(a, c.rocks)
      );
    case "pizza":
      return (
        line &&
        a.length === 2 &&
        dist(a[0], a[1]) > 0.35 &&
        a.every((p) => Math.abs(dist(p, [0.5, 0.5]) - 0.42) < 0.001)
      );
    case "mirror":
    case "draw":
      return (
        line &&
        a.some((p) => dist(p, a[0]) > 0.05) &&
        (c.kind !== "mirror" || a.every((p) => p[0] >= 0.5))
      );
    default:
      return false;
  }
}
const similarity = (d, scale) => Math.max(0, 1 - d / scale);
function sample(line) {
  const lengths = [0];
  for (let i = 1; i < line.length; i++)
    lengths.push(lengths.at(-1) + dist(line[i - 1], line[i]));
  let j = 1;
  return Array.from({ length: 64 }, (_, i) => {
    const s = (lengths.at(-1) * i) / 63;
    while (j < line.length - 1 && lengths[j] < s) j++;
    const t = (s - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1);
    return line[j].map((n, k) => line[j - 1][k] * (1 - t) + n * t);
  });
}
function gap(a, b) {
  return (
    a.reduce((sum, p) => sum + Math.min(...b.map((q) => dist(p, q))), 0) /
    a.length
  );
}
function cut([p, q]) {
  const [x, y] = px(p),
    [u, v] = px(q),
    angle = Math.atan2(v - y, u - x);
  return [angle, (x - 300) * Math.sin(angle) - (y - 200) * Math.cos(angle)];
}
export function evaluate(c, a, b) {
  let s, detail;
  const d = Math.abs(a - b);
  switch (c.kind) {
    case "spot":
    case "seat":
    case "center": {
      const delta = dist(a, b);
      s = similarity(delta, c.kind === "center" ? 0.35 : 0.85);
      detail =
        c.kind === "seat"
          ? "Seat distance across rows and columns"
          : Math.round((delta / Math.hypot(1.5, 1)) * 100) +
            "% of the board diagonal apart";
      break;
    }
    case "shade":
    case "choice":
    case "maze":
      s = Number(a === b);
      detail = s
        ? "Same selection · exact match"
        : "Different selections · exact matches only";
      break;
    case "glass":
      s = similarity(d, 0.5);
      detail = Math.round(d * 100) + " percentage points apart";
      break;
    case "time":
      s = similarity(d, c.target * 0.5);
      detail = d.toFixed(2) + " seconds apart · " + c.target + "s target";
      break;
    case "trees":
    case "room": {
      const permutations =
        c.kind === "room"
          ? [[0, 1, 2]]
          : [
              [0, 1, 2],
              [0, 2, 1],
              [1, 0, 2],
              [1, 2, 0],
              [2, 0, 1],
              [2, 1, 0],
            ];
      const mean = Math.min(
        ...permutations.map(
          (order) => order.reduce((n, j, i) => n + dist(a[i], b[j]), 0) / 3,
        ),
      );
      s = similarity(mean, 0.8);
      detail =
        c.kind === "trees"
          ? "Closest tree pairs, in any order"
          : "Sofa, table and chair matched by item";
      break;
    }
    case "pizza": {
      const [x, h] = cut(a),
        [y, k] = cut(b);
      const angle = Math.acos(Math.min(1, Math.abs(Math.cos(x - y))));
      const offset = Math.abs(h - (Math.cos(x - y) < 0 ? -k : k));
      s = 0.7 * similarity(angle, Math.PI / 2) + 0.3 * similarity(offset, 160);
      detail =
        Math.round((angle * 180) / Math.PI) +
        "° apart · 70% angle, 30% cut position";
      break;
    }
    default: {
      const x = sample(a),
        y = sample(b);
      const g = (gap(x, y) + gap(y, x)) / 2;
      const size = (line) =>
        Math.hypot(
          ...[0, 1].map(
            (k) =>
              Math.max(...line.map((p) => p[k])) -
              Math.min(...line.map((p) => p[k])),
          ),
        );
      if (c.kind === "path") {
        const length = (path) =>
          path.slice(1).reduce((sum, p, i) => sum + dist(path[i], p), 0);
        const l = length(x),
          r = length(y);
        s = 0.8 * similarity(g, 0.25) + (0.2 * Math.min(l, r)) / Math.max(l, r);
        detail = "80% route overlap · 20% length match";
        break;
      }
      const extent = Math.max(size(x), size(y), 0.08);
      s =
        similarity(g, 0.12 + extent * 0.28) * 0.8 +
        0.2 * similarity(Math.abs(size(x) - size(y)), extent);
      detail = "80% outline alignment · 20% size match";
    }
  }
  return { value: Math.round(100 * s), detail };
}
