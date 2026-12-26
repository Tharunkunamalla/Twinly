import { Board, ink as colors } from "./Boards";
import { palette } from "./game";
import React, { useState, useEffect } from "react";
import { Check, ArrowRight, Timer } from "lucide-react";
import { valid, modes } from "./game";
import Cinema from "./Cinema";
import { icons } from "./Home";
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
  const [a, set] = useState();
  const [start, time] = useState(null);
  const c = r.challenge;
  const visual = m !== 1 && m !== 2;
  const Icon = icons[m],
    waiting = locked[me] && !answers;
  useEffect(() => {
    if (scene != null)
      localStorage.recent = JSON.stringify(
        [scene, ...JSON.parse(localStorage.recent || "[]")].slice(0, 25),
      );
  }, [scene]);
  function board() {
    if (c.advanced) return <Cinema {...{ me, answers, a, set }} />;
    return <Board {...{ c, a, set, answers, me }} />;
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
          <p>{r.scores.at(-1).detail}</p>
          {visual && board()}
          <div className="flex justify-around gap-3">
            {names.map((n, i) => (
              <div key={i} className="min-w-0 wrap-anywhere">
                <b style={{ color: colors[i] }}>{n}</b>
                {c.kind === "shade" && (
                  <div
                    className="h-10 rounded-lg"
                    style={{ background: palette[answers[i]] }}
                  />
                )}
                <h4>
                  {m === 1
                    ? c.options[answers[i]]
                    : m === 2
                      ? answers[i] + "s"
                      : c.kind === "glass"
                        ? Math.round(answers[i] * 100) + "%"
                        : c.kind === "maze"
                          ? "Exit " + ["A", "B", "C"][answers[i]]
                          : c.kind === "center"
                            ? Math.round(
                                Math.hypot(
                                  (answers[i][0] - 0.5) * 600,
                                  (answers[i][1] - 0.5) * 400,
                                ),
                              ) + " units off centre"
                            : ""}
                </h4>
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
          {visual && board()}
          {m === 1 && (
            <div className="grid grid-cols-2 gap-3">
              {c.options.map((label, i) => (
                <button
                  key={label}
                  aria-pressed={a === i}
                  className={
                    "flex-col rounded-2xl border-2 p-3 " +
                    (a === i
                      ? "border-violet-600 bg-violet-100"
                      : "border-zinc-200")
                  }
                  onClick={() => set(i)}
                >
                  {c.kind === "shade" && (
                    <span
                      className="h-9 w-full rounded-lg"
                      style={{ background: palette[i] }}
                    />
                  )}
                  {label}
                </button>
              ))}
            </div>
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
          <button
            className="btn primary"
            disabled={!valid(c, a)}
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
