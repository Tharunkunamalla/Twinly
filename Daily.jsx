import React, { useState, useEffect } from "react";
import { Flame, Trophy } from "lucide-react";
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
      if (answer) set(null);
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
    <section id="daily" className="text-center">
      <label>DAILY CHALLENGE · SOLO</label>
      <h3>{data.q}</h3>
      <p>
        {answer
          ? "Today’s heatmap · " +
            data.total +
            (data.total === 1 ? " pick" : " picks")
          : "Tap a spot to compare your choice with everyone playing today."}
      </p>
      <div
        className="board relative mx-auto aspect-[3/2] max-w-xl overflow-hidden"
        style={{
          ...sceneStyle(scene),
          touchAction: "auto",
        }}
        onClick={(e) => {
          if (answer) return;
          const b = e.currentTarget.getBoundingClientRect();
          set([(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]);
        }}
      >
        {answer &&
          data.bins.map((v, i) =>
            v ? (
              <div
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
          <div
            className="absolute size-5 rounded-full bg-violet-600 border-4 border-white -translate-1/2"
            style={{ left: pin[0] * 100 + "%", top: pin[1] * 100 + "%" }}
          />
        )}
      </div>
      {answer ? (
        <div className="max-w-xl mx-auto">
          <p className="mt-4">
            Your pin is purple. Warm spots show popular picks.
          </p>
          <div className="mt-6 rounded-3xl border border-violet-200 p-6 text-left">
            <label className="flex items-center gap-2">
              <Trophy size={20} /> TODAY’S TOP 10
            </label>
            <h3>
              {data.total < 2
                ? "You’re first here!"
                : "#" + data.me.rank + " · " + data.me.score + "% crowd sync"}
            </h3>
            <p>
              {data.total < 2
                ? "Scores appear when a second player joins."
                : "Closer to the average pin means a higher score. Rankings update as people play."}
            </p>
            {data.top.map((p, i) => (
              <div
                key={i}
                className={
                  "mt-2 flex gap-3 rounded-xl p-3 " +
                  (p.you ? "bg-violet-100 text-violet-900" : "bg-zinc-50")
                }
              >
                <b>{p.rank ? "#" + p.rank : "—"}</b>
                <span className="flex-1 truncate">
                  {p.name}
                  {p.you ? " (you)" : ""}
                </span>
                <b>{p.score == null ? "Pending" : p.score + "%"}</b>
              </div>
            ))}
          </div>
          <small>One pick per browser · Resets at midnight UTC</small>
        </div>
      ) : (
        <div className="mx-auto max-w-sm">
          <input
            aria-label="Leaderboard nickname"
            maxLength={18}
            value={name}
            onChange={(e) => nick(e.target.value)}
            placeholder="Public nickname (optional)"
          />
          <button
            className="btn primary mt-3"
            disabled={!pick || busy}
            onClick={() => load(pick)}
          >
            <Flame /> {busy ? "Saving…" : "Reveal heatmap"}
          </button>
          <small>
            One pick per day. Aim for the crowd’s average spot to top the
            leaderboard. Your nickname will be public.
          </small>
        </div>
      )}
    </section>
  );
}
