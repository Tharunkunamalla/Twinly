import React, { useState, useEffect } from "react";
import { Flame } from "lucide-react";
import { scenes } from "./game";
import toast from "react-hot-toast";
export default function Daily() {
  const [data, update] = useState(null),
    [pick, set] = useState(null);
  async function load(answer) {
    try {
      const res = await fetch(
        "/daily",
        answer
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ day: data.day, answer }),
            }
          : {},
      );
      if (!res.ok) throw Error();
      const d = await res.json();
      if (answer) localStorage.setItem("daily" + d.day, JSON.stringify(answer));
      update(d);
    } catch {
      toast.error("Could not load the daily challenge. Refresh to retry.");
    }
  }
  useEffect(() => {
    load();
  }, []);
  if (!data) return null;
  const scene = data.day % 4,
    answer = JSON.parse(localStorage.getItem("daily" + data.day) || "null");
  const pin = answer || pick;
  const peak = Math.max(1, ...data.bins);
  return (
    <section id="daily" className="text-center">
      <label>DAILY CHALLENGE · SOLO</label>
      <h3>{scenes[scene][Math.floor(data.day / 4) % 4]}</h3>
      <p>
        {answer
          ? "Today’s heatmap · " + data.total + " picks"
          : "Tap a spot to compare your choice with everyone playing today."}
      </p>
      <div
        className="board relative mx-auto aspect-[3/2] max-w-xl overflow-hidden"
        style={{
          backgroundImage: "url(/scenes.png)",
          backgroundPosition:
            (scene % 2 ? "right" : "left") +
            " " +
            (scene > 1 ? "bottom" : "top"),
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
        <small>Your pin is purple. Come back tomorrow for a new scene.</small>
      ) : (
        <button
          className="btn primary mt-3"
          disabled={!pick}
          onClick={() => load(pick)}
        >
          <Flame /> Reveal heatmap
        </button>
      )}
    </section>
  );
}
