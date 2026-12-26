import React, { useState, useRef, useEffect } from "react";
import { Check, ArrowRight, Timer } from "lucide-react";
import { valid, modes } from "./game";
import Cinema from "./Cinema";
import { icons } from "./Home";
const colors = ["#7641ff", "#f86620"];
function point(e) {
  const b = e.currentTarget.getBoundingClientRect();
  return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height].map(
    (n) => Math.max(0, Math.min(1, n)),
  );
}
export default function Round({ r, socket }) {
  const {
    challenge: { m, q, scene },
    answers,
    names,
    me,
    round,
    limit,
    locked,
    ready,
  } = r;
  const [a, set] = useState(m === 1 ? "#a84cff" : undefined);
  const [start, time] = useState(null);
  const pen = useRef(false);
  const Icon = icons[m],
    waiting = locked[me] && !answers;
  useEffect(() => {
    if (scene != null)
      localStorage.recent = JSON.stringify(
        [scene, ...JSON.parse(localStorage.recent || "[]")].slice(0, 2),
      );
  }, [scene]);
  const values = answers || [a];
  function board() {
    if (r.challenge.advanced) return <Cinema {...{ me, answers, a, set }} />;
    return (
      <svg
        className="board"
        style={
          m === 0
            ? {
                backgroundImage: "url(/scenes.png)",
                backgroundPosition:
                  (scene % 2 ? "right" : "left") +
                  " " +
                  (scene > 1 ? "bottom" : "top"),
              }
            : {}
        }
        viewBox="0 0 600 400"
        onPointerDown={(e) => {
          if (locked[me]) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pen.current = true;
          set(m === 0 ? point(e) : [point(e)]);
        }}
        onLostPointerCapture={() => (pen.current = false)}
        onPointerMove={(e) => {
          if (m === 4 && pen.current && !locked[me]) {
            const p = point(e);
            set((old) => (old.length >= 500 ? old : [...old, p]));
          }
        }}
      >
        {values.map(
          (v, i) =>
            v &&
            (m === 0 ? (
              <circle
                key={i}
                cx={600 * v[0]}
                cy={400 * v[1]}
                fill={colors[answers ? i : me]}
                r={answers && i ? 10 : 16}
                stroke="white"
                strokeWidth={3}
              />
            ) : (
              <polyline
                key={i}
                points={v
                  .map(([x, y]) => [x * 600, y * 400].join(","))
                  .join(" ")}
                fill="none"
                stroke={colors[answers ? i : me]}
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity=".83"
              />
            )),
        )}
      </svg>
    );
  }
  return (
    <>
      <label className="flex justify-center gap-2 items-center">
        <Icon size={18} />
        {modes[m]} · Round {round}
        {limit ? " / " + limit : ""}
      </label>
      <h3>{q}</h3>
      {answers ? (
        <div className="pop">
          <strong>{r.scores.at(-1).value}% sync</strong>
          {(m === 0 || m === 4) && board()}
          <div className="flex justify-around gap-3">
            {names.map((n, i) => (
              <div key={i} className="min-w-0 wrap-anywhere">
                <b style={{ color: colors[i] }}>{n}</b>
                {m === 1 && (
                  <div
                    style={{ background: answers[i] }}
                    className="h-12 rounded-xl"
                  />
                )}
                {m !== 0 && m !== 4 && (
                  <h4>
                    {answers[i]}
                    {m === 2 ? "s" : ""}
                  </h4>
                )}
              </div>
            ))}
          </div>
          <button
            className="btn primary"
            disabled={ready[me]}
            onClick={() => socket.emit("ready", round)}
          >
            {ready[me]
              ? "Waiting for friend…"
              : round === limit
                ? "See results"
                : "Next round"}{" "}
            <ArrowRight />
          </button>
          {!limit && (
            <button onClick={() => socket.emit("finish")}>Finish match</button>
          )}
        </div>
      ) : waiting ? (
        <p className="py-12">Locked in! Waiting for {names[1 - me]}…</p>
      ) : (
        <>
          {(m === 0 || m === 4) && (
            <>
              {board()}
              <small>
                {r.challenge.advanced
                  ? ""
                  : m === 0
                    ? "Tap the scene to place your pin."
                    : "Draw in one stroke. Start again to redraw."}
              </small>
            </>
          )}
          {m === 1 && (
            <>
              <div className="h-28 rounded-2xl" style={{ background: a }} />
              <input
                type="color"
                aria-label="Choose colour"
                value={a}
                onChange={(e) => set(e.target.value)}
              />
            </>
          )}
          {m === 2 && (
            <button
              className="btn dark"
              onClick={() => {
                if (start === null) {
                  set(undefined);
                  time(performance.now());
                } else {
                  set(Math.round((performance.now() - start) / 10) / 100);
                  time(null);
                }
              }}
            >
              <Timer />
              {start !== null
                ? "Stop"
                : a !== undefined
                  ? a + "s · Retry"
                  : "Start"}
            </button>
          )}
          {(m === 3 || m === 5) && (
            <input
              autoFocus
              type={m === 3 ? "text" : "number"}
              placeholder={m === 3 ? "Your answer" : "1 – 100"}
              maxLength={48}
              onChange={(e) =>
                set(m === 3 ? e.target.value : Number(e.target.value))
              }
            />
          )}
          <button
            className="btn primary"
            disabled={!valid(m, a)}
            onClick={() => socket.emit("answer", round, a)}
          >
            Lock in <Check />
          </button>
          <small>
            {names[1 - me]} {locked[1 - me] ? "is ready" : "is thinking…"}
          </small>
        </>
      )}
    </>
  );
}
