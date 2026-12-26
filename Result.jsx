import React from "react";
import { Download, Repeat, Share2 } from "lucide-react";
import { modes } from "./game";
const average = (s) =>
  Math.round(s.reduce((n, v) => n + v.value, 0) / s.length);
export default function Result({ r, socket, copy }) {
  const played = r.scores.filter((s) => s.value !== null);
  const total = played.length ? average(played) : null,
    title =
      total === null
        ? "No shared answers"
        : total >= 90
          ? "Two Bodies, One Brain"
          : total >= 75
            ? "Almost Telepathic"
            : total >= 50
              ? "On the Same Wavelength"
              : "Beautifully Different";
  const rows = modes
    .map((name, m) => [name, average(played.filter((v) => v.m === m))])
    .filter((v) => Number.isFinite(v[1]));
  const names = r.names.join(" × ");
  function download() {
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 1100;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#6937ed";
    ctx.fillRect(0, 0, 900, 1100);
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    const line = (s, y, size) => {
      ctx.font = "bold " + size + 'px "DM Sans Variable", sans-serif';
      ctx.fillText(s, 450, y, 790);
    };
    line("twinly", 100, 56);
    line(names, 218, 48);
    line(total + "%", 422, 195);
    line("MIND SYNC", 487, 37);
    line(title, 590, 52);
    rows.forEach(([n, s], i) =>
      line(n + "   ·   " + s + "%", 660 + i * 53, 34),
    );
    line("Just for fun", 1060, 24);
    const a = document.createElement("a");
    a.download = "twinly.png";
    a.href = c.toDataURL();
    a.click();
  }
  return (
    <>
      <label>{names}</label>
      <strong>{total === null ? "—" : total + "%"}</strong>
      <b>Mind Sync</b>
      <h3>{title}</h3>
      {rows.map(([n, s]) => (
        <div key={n} className="flex justify-between my-2">
          <span>{n}</span>
          <b>{s}%</b>
        </div>
      ))}
      <small>
        {played.length} of {r.round} rounds scored
      </small>
      <button
        className="btn primary"
        disabled={r.ready[r.me]}
        onClick={() => socket.emit("ready", r.round)}
      >
        <Repeat />
        {r.ready[r.me] ? "Waiting…" : "Rematch"}
      </button>
      {played.length > 0 && (
        <div className="actions">
          <button onClick={download}>
            <Download /> Save card
          </button>
          <button
            onClick={() =>
              copy(
                names +
                  " scored " +
                  total +
                  "% Mind Sync on Twinly! " +
                  title +
                  " " +
                  location.origin,
              )
            }
          >
            <Share2 /> Copy result
          </button>
        </div>
      )}
    </>
  );
}
