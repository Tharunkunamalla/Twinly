import React, { useRef } from "react";
import { sceneStyle } from "./catalog";
import { rocks, routes, clearPath } from "./game";
import { Sofa, Armchair, Table2, TreeDeciduous } from "lucide-react";
export const ink = ["#7338ef", "#ef6217"];
const coord = (e) => {
  const b = e.currentTarget.getBoundingClientRect();
  return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height].map(
    (v) => Math.max(0, Math.min(1, v)),
  );
};
const points = (line) =>
  line.map(([x, y]) => [x * 600, y * 400].join(",")).join(" ");
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
export const hints = {
  spot: "Tap the scene to place your pin.",
  center: "Tap where you think the centre is.",
  pizza: "Drag from one edge of the crust to another.",
  glass: "Tap or drag inside the glass to set the level.",
  trees: "Tap three places, then drag a tree to move it.",
  room: "Tap to place a sofa, table and chair in order. Drag to adjust.",
  maze: "Pick an exit to highlight its route.",
  path: "Start on A and finish on B without touching a rock.",
  draw: "Draw in one stroke. Start again to redraw.",
  mirror: "Draw on the right side in one stroke.",
};
const furniture = [Sofa, Table2, Armchair];
function rim([x, y]) {
  const angle = Math.atan2(y - 0.5, (x - 0.5) * 1.5);
  return [0.5 + 0.28 * Math.cos(angle), 0.5 + 0.42 * Math.sin(angle)];
}
export function Board({ c, a, set, answers, me }) {
  const { kind: k } = c,
    drag = useRef(null);
  const grid = React.useId();
  const layout = k === "room" || k === "trees";
  const values = answers || [a];
  function update(e, down) {
    if (answers || !e.isPrimary || (!down && drag.current === null)) return;
    const [x, y] = coord(e),
      p = [x, y];
    if (down) {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = 0;
    }
    if (layout) {
      const next = a ? [...a] : [];
      if (down) {
        const nearest = next.findIndex(
          ([u, v]) => Math.hypot((u - x) * 600, (v - y) * 400) < 40,
        );
        drag.current = nearest >= 0 ? nearest : next.length;
      }
      if (drag.current >= 3) return;
      next[drag.current] = [clamp(x, 0.08, 0.92), clamp(y, 0.13, 0.87)];
      set(next);
    } else if (k === "glass") set(clamp((350 - 400 * y) / 300, 0, 1));
    else if (k === "pizza") set((old) => (down ? [rim(p)] : [old[0], rim(p)]));
    else if (["draw", "path", "mirror"].includes(k)) {
      if (k === "mirror") p[0] = Math.max(0.5, x);
      set((old) =>
        down
          ? [p]
          : old.length >= 500
            ? [...old.slice(0, 499), p]
            : [...old, p],
      );
    } else if (k !== "maze") set(p);
  }
  return (
    <>
      <svg
        className="board"
        viewBox="0 0 600 400"
        style={
          k === "spot"
            ? sceneStyle(c.scene)
            : {
                background:
                  k === "trees"
                    ? "#e1edc1"
                    : k === "room"
                      ? "#ffebd5"
                      : undefined,
              }
        }
        onPointerDown={(e) => update(e, true)}
        onPointerMove={(e) => update(e, false)}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {k === "draw" && (
          <>
            <defs>
              <pattern
                id={grid}
                width="22"
                height="22"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="10" cy="10" r="1.6" fill="#c9bfee" />
              </pattern>
            </defs>
            <rect width="600" height="400" fill={"url(#" + grid + ")"} />
          </>
        )}
        {layout && (
          <>
            <defs>
              <pattern
                id={grid}
                width={k === "room" ? 100 : 36}
                height={k === "room" ? 30 : 36}
                patternUnits="userSpaceOnUse"
              >
                {k === "room" ? (
                  <rect width="100" height="30" fill="none" stroke="#e9cdb0" />
                ) : (
                  <circle cx="8" cy="10" r="2" fill="#bad584" />
                )}
              </pattern>
            </defs>
            <rect
              width="600"
              height="400"
              fill={"url(#" + grid + ")"}
              stroke={k === "room" ? "#996342" : "#a0bf65"}
              strokeWidth="18"
            />
            {k === "room" && (
              <path
                d="M200 9H400 M45 392H135"
                stroke="white"
                strokeWidth="16"
              />
            )}
          </>
        )}
        {k === "pizza" && (
          <>
            <circle
              cx="300"
              cy="200"
              r="170"
              fill="#ffb642"
              stroke="#bf5621"
              strokeWidth="13"
            />
            <circle
              cx="300"
              cy="200"
              r="147"
              fill="#ffda63"
              stroke="#ef702d"
              strokeWidth="7"
            />
            {Array.from({ length: 17 }, (_, i) => (
              <g
                key={i}
                transform={
                  "translate(300 200) rotate(" +
                  i * 137.5 +
                  ") translate(" +
                  Math.sqrt(i) * 32 +
                  " 0)"
                }
              >
                <circle
                  r="17"
                  fill="#d93724"
                  stroke="#af2d20"
                  strokeWidth="2"
                />
                <ellipse cx="22" cy="14" rx="9" ry="4" fill="#608638" />
              </g>
            ))}
          </>
        )}
        {k === "glass" && (
          <rect
            x="193"
            y="50"
            width="214"
            height="300"
            rx="14"
            fill="white"
            stroke="#3a284d"
            strokeWidth="6"
          />
        )}
        {k === "path" && (
          <>
            {(c.rocks ?? rocks).map(([x, y, r]) => (
              <g key={x}>
                <circle cx={x} cy={y} r={r} fill="#66587f" />
                <circle cx={x - 6} cy={y - 9} r={r - 12} fill="#9688ad" />
              </g>
            ))}
            {["A", "B"].map((v, i) => (
              <g key={v}>
                <circle cx={i ? 552 : 48} cy="200" r="35" fill="#2d213e" />
                <text
                  x={i ? 552 : 48}
                  y="210"
                  textAnchor="middle"
                  fill="white"
                  fontSize="30"
                >
                  {v}
                </text>
              </g>
            ))}
          </>
        )}
        {k === "maze" && (
          <>
            <rect width="600" height="400" fill="#34284f" />
            <g
              fill="none"
              stroke="#eee8ff"
              strokeWidth="38"
              strokeLinejoin="round"
            >
              {routes.map((line, i) => (
                <polyline key={i} points={line.join(" ")} />
              ))}
              <path d="M180 60V134 M100 300V365H240 M430 200V286H520 M430 120V52H540 M294 300V254 M40 200V65" />
            </g>
            {["A", "B", "C"].map((s, i) => (
              <g
                key={i}
                transform={"translate(561 " + routes[i].at(-1)[1] + ")"}
              >
                <circle r="26" fill="#ffbc47" />
                <text y="9" textAnchor="middle" fontSize="26">
                  {s}
                </text>
              </g>
            ))}
            <circle cx="40" cy="200" r="14" fill="#ff772a" />
          </>
        )}
        {k === "mirror" && (
          <>
            <path
              d="M300 22V380"
              stroke="#ada3bd"
              strokeDasharray="8 8"
              strokeWidth="3"
            />
            <path
              d="M300 190 C92 -90 24 146 188 215 C90 254 208 440 300 232Z"
              stroke="#32214e"
              strokeWidth="6"
              fill="#ffbd7a"
            />
            <path
              d="M300 260V160L270 117 M300 160L330 117"
              fill="none"
              stroke="#32214e"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </>
        )}
        {k === "center" && answers && (
          <path d="M280 200H320M300 180V220" stroke="black" strokeWidth="4" />
        )}
        {values.map((v, i) => {
          if (v == null) return null;
          const color = ink[answers ? i : me];
          if (layout)
            return (
              <g key={i}>
                {v.map(([x, y], j) => {
                  const Item = k === "trees" ? TreeDeciduous : furniture[j];
                  return (
                    <g
                      key={j}
                      transform={"translate(" + 600 * x + " " + 400 * y + ")"}
                    >
                      <circle
                        r={answers && i ? 25 : 35}
                        fill={color}
                        opacity=".86"
                      />
                      <Item x="-19" y="-19" size="38" color="white" />
                    </g>
                  );
                })}
              </g>
            );
          if (k === "glass")
            return (
              <rect
                key={i}
                x={answers ? 197 + i * 103 : 197}
                y={350 - 300 * v}
                width={answers ? 103 : 206}
                height={300 * v}
                rx="6"
                fill={color}
                opacity=".8"
              />
            );
          if (k === "spot" || k === "center")
            return (
              <circle
                key={i}
                cx={600 * v[0]}
                cy={400 * v[1]}
                r={i ? 10 : 16}
                fill={color}
                stroke="white"
                strokeWidth="3"
              />
            );
          return (
            <polyline
              key={i}
              points={k === "maze" ? routes[v].join(" ") : points(v)}
              fill="none"
              stroke={
                k === "path" && !clearPath(v, c.rocks) ? "#c11e38" : color
              }
              strokeWidth={answers && !i ? 10 : 6}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity=".85"
            />
          );
        })}
      </svg>
      {!answers && (
        <>
          {k === "maze" && (
            <div className="exitRow">
              {["A", "B", "C"].map((s, i) => (
                <button key={i} aria-pressed={a === i} onClick={() => set(i)}>
                  Exit {s}
                </button>
              ))}
            </div>
          )}
          {layout && (
            <div className="placements">
              {["Sofa", "Table", "Chair"].map((name, i) => {
                const Icon = k === "trees" ? TreeDeciduous : furniture[i];
                return (
                  <span
                    key={i}
                    className={
                      i < (a?.length ?? 0)
                        ? "placed"
                        : i === (a?.length ?? 0)
                          ? "nextItem"
                          : ""
                    }
                  >
                    <Icon size={16} />
                    {k === "trees" ? "Tree " + (i + 1) : name}
                  </span>
                );
              })}
            </div>
          )}
          <div className="boardTools">
            <small>
              {k === "path" && a && !clearPath(a, c.rocks)
                ? "Rock hit! Draw a new route from A."
                : layout && a?.length === 3
                  ? "Keep the three items apart. Drag to adjust."
                  : hints[k]}
            </small>
            {k !== "maze" && (
              <button disabled={a == null} onClick={() => set(undefined)}>
                Clear
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
