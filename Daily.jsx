import React, { useState, useEffect } from "react";
import {
  Flame,
  Trophy,
  CalendarDays,
  ChevronDown,
  UserRound,
} from "lucide-react";
import { sceneStyle } from "./catalog";
import toast from "react-hot-toast";
export default function Daily() {
  const [data, update] = useState(null),
    [pick, set] = useState(null);
  const [name, nick] = useState(localStorage.nick || ""),
    [busy, wait] = useState(false);
  async function load(answer) {
    try {
      if (answer) wait(true);
      const res = await fetch(
        "/daily",
        answer
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ day: data.day, answer, name }),
            }
          : {},
      );
      if (!res.ok) throw Error();
      const d = await res.json();
      if (answer || d.day !== data?.day) set(null);
      update(d);
    } catch {
      toast.error("Could not load the daily challenge. Refresh to retry.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (!data) return;
    const t = setInterval(() => {
      if (
        !busy &&
        (data.answer || Math.floor(Date.now() / 86400000) !== data.day)
      )
        load();
    }, 20000);
    return () => clearInterval(t);
  }, [data, busy]);
  if (!data) return null;
  const { scene, answer } = data;
  const pin = answer || pick;
  const peak = Math.max(1, ...(data.bins || []));
  return (
    <section id="daily" aria-labelledby="dailyQuestion">
      <div className="dailyPrompt">
        <div className="dailyStamp">
          <CalendarDays size={17} /> Daily challenge
          <time>
            {new Date(data.day * 86400000).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </time>
        </div>
        <h3 id="dailyQuestion">{data.q}</h3>
        <p>
          {answer
            ? "Your pin is purple. Warm spots show popular picks."
            : "Tap the photo to place your pin. The closer you get to the crowd’s average, the higher you rank."}
        </p>
      </div>
      <button
        type="button"
        aria-label={
          answer
            ? "Today’s heatmap"
            : "Choose a spot. Use arrow keys to adjust your pin."
        }
        aria-disabled={!!answer || busy}
        className="board relative aspect-[3/2] overflow-hidden"
        onKeyDown={(e) => {
          if (answer || busy) return;
          const delta = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
          }[e.key];
          if (!delta) return;
          e.preventDefault();
          set(
            (pick || [0.5, 0.5]).map((v, i) =>
              Math.max(0, Math.min(1, v + delta[i] * 0.02)),
            ),
          );
        }}
        style={{
          ...sceneStyle(scene),
          touchAction: "auto",
        }}
        onClick={(e) => {
          if (answer || busy) return;
          if (!e.detail) return set(pick || [0.5, 0.5]);
          const b = e.currentTarget.getBoundingClientRect();
          set([(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]);
        }}
      >
        {answer &&
          data.bins.map((v, i) =>
            v ? (
              <span
                key={i}
                className="absolute rounded-full"
                style={{
                  width: "16%",
                  aspectRatio: 1,
                  left: (((i % 18) + 0.5) * 100) / 18 + "%",
                  top: ((Math.floor(i / 18) + 0.5) * 100) / 12 + "%",
                  transform: "translate(-50%,-50%)",
                  background:
                    "radial-gradient(#ff1133,#ffb70099,transparent 70%)",
                  opacity: 0.35 + (0.65 * v) / peak,
                }}
              />
            ) : null,
          )}
        {pin && (
          <span
            className="absolute size-5 rounded-full bg-violet-600 border-4 border-white -translate-1/2"
            style={{ left: pin[0] * 100 + "%", top: pin[1] * 100 + "%" }}
          />
        )}
      </button>
      <div className="dailyControls">
        {answer ? (
          <>
            <div role="status" className="dailyScore">
              {data.total < 2
                ? "First pin today!"
                : "#" + data.me.rank + " · " + data.me.score + "% crowd sync"}
            </div>
            <p>
              {data.total < 2
                ? "Scores appear with the next pick."
                : data.total + " picks today · Rankings update as people play."}
            </p>
            <details>
              <summary>
                <Trophy size={18} /> Today’s top 10 <ChevronDown size={16} />
              </summary>
              <ol>
                {data.top.map((p, i) => (
                  <li key={i} className={p.you ? "myRank" : ""}>
                    <b>{p.rank ? "#" + p.rank : "—"}</b>
                    <span className="flex-1 truncate">
                      {p.name}
                      {p.you ? " (you)" : ""}
                    </span>
                    <b>{p.score == null ? "Pending" : p.score + "%"}</b>
                  </li>
                ))}
              </ol>
            </details>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pick && !busy) load(pick);
            }}
          >
            <div className="dailyName">
              <UserRound size={17} />
              <input
                aria-label="Public nickname (optional)"
                maxLength={18}
                value={name}
                onChange={(e) => nick(e.target.value)}
                placeholder="Public nickname (optional)"
              />
            </div>
            <button className="btn primary" disabled={!pick || busy}>
              <Flame size={19} />
              {busy ? "Saving…" : "Reveal heatmap"}
            </button>
          </form>
        )}
        <small>One pick per day · Resets at midnight UTC</small>
      </div>
    </section>
  );
}
