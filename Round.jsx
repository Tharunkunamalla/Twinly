import { Board, ink as colors } from "./Boards";
import { palette } from "./game";
import React, { useState, useEffect } from "react";
import { ArrowRight, Timer } from "lucide-react";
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
  } = r;
  const [a, set] = useState();
  const [start, time] = useState(null);
  useEffect(() => {
    if (!answers && !r.trial) window.scrollTo({ top: 0, behavior: "instant" });
  }, [round]);
  const c = r.challenge;
  const visual = m !== 1 && m !== 2;
  const Icon = icons[m];
  const [left, tick] = useState(() => Math.ceil(r.remaining / 1000));
  useEffect(() => {
    if (answers || r.trial) return;
    const update = () =>
      tick(Math.max(0, Math.ceil((r.until - performance.now()) / 1000)));
    update();
    const id = setInterval(update, 200);
    return () => clearInterval(id);
  }, [r.until, answers]);
  useEffect(() => {
    if (answers || r.trial) return;
    const id = setInterval(() => {
      if (dirty.current) {
        socket.emit("draft", r.match, round, current.current);
        dirty.current = false;
      }
    }, 120);
    return () => clearInterval(id);
  }, [answers, r.match, round]);
  const current = React.useRef(),
    dirty = React.useRef(false);
  useEffect(() => {
    current.current = a;
    dirty.current = true;
  }, [a]);
  useEffect(() => {
    if (!r.trial && !answers && scene != null)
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
        {modes[m]} ·{" "}
        {r.trial
          ? "Solo preview"
          : "Round " + round + (limit ? " / " + limit : "")}
      </label>
      {!answers && !r.trial && (
        <div className="mt-4" aria-label="Round time">
          {start === null ? (
            <>
              <b className={left <= 5 ? "text-red-600" : "text-violet-700"}>
                {left}s left
              </b>
              <div className="h-1.5 rounded-full bg-violet-100 overflow-hidden mt-2">
                <div
                  className="h-full bg-violet-600 transition-all"
                  style={{
                    width: Math.min(100, (left * 100000) / r.duration) + "%",
                  }}
                />
              </div>
            </>
          ) : (
            <b>Clock hidden · tap Stop when ready</b>
          )}
        </div>
      )}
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
        </div>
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
            onClick={() => socket.emit("answer", r.match, round, a)}
          >
            {round === limit ? "Lock in" : "Lock in & next"} <ArrowRight />
          </button>
          <small>
            {r.trial
              ? "Compare your pick with a sample answer."
              : "Valid answers save at time’s up. Empty rounds are skipped."}
          </small>
          {!limit && (
            <button className="mt-4" onClick={() => socket.emit("finish")}>
              End after current rounds
            </button>
          )}
        </>
      )}
    </>
  );
}
export function History({ r }) {
  const [opened, open] = useState(null);
  return (
    <section style={{ padding: "22px 0 0", width: "100%" }}>
      <label>
        Round comparisons · {r.history.length}
        {r.limit ? " / " + r.limit : ""}
      </label>
      {r.history.map((item) => (
        <details
          key={item.round}
          open={opened === item.round}
          onToggle={(e) => {
            if (e.currentTarget.open) open(item.round);
            else open((prev) => (prev === item.round ? null : prev));
          }}
        >
          <summary style={{ fontSize: 16, padding: "14px 0" }}>
            {item.round}. {modes[item.challenge.m]}{" "}
            <b>{item.value === null ? "Skipped" : item.value + "% sync"} ＋</b>
          </summary>
          {opened !== item.round ? null : item.value === null ? (
            <p>
              {item.challenge.q} · {item.detail}
            </p>
          ) : (
            <Round r={{ ...r, ...item, scores: [item] }} />
          )}
        </details>
      ))}
    </section>
  );
}
