import React, { useState } from "react";
import { storyCard } from "./story";
import toast from "react-hot-toast";
import { Download, Repeat, Share2 } from "lucide-react";
import { Mascots } from "./Sky";
import { icons } from "./Home";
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
  const [saving, setSaving] = useState(false);
  async function download() {
    setSaving(true);
    try {
      const blob = await storyCard({
        names,
        title,
        total,
        rows,
        played: played.length,
        rounds: r.round,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = "twinly-story.png";
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      toast.error("Could not save the card. Please try again.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="scoreSheet pop">
      <div className="scoreHero">
        <Mascots compact />
        <div className="scoreNames">{names}</div>
        <strong>{total === null ? "—" : total + "%"}</strong>
        <b>Mind Sync</b>
        <h3>{title}</h3>
      </div>
      <div className="scoreBody">
        <h3>Match results</h3>
        {rows.map(([n, s]) => {
          const Icon = icons[modes.indexOf(n)];
          return (
            <div key={n} className="scoreLine">
              <Icon size={17} />
              <span>{n}</span>
              <div>
                <i style={{ width: s + "%" }} />
              </div>
              <b>{s}%</b>
            </div>
          );
        })}
        <small>
          {played.length} of {r.round} rounds scored
        </small>
        {r.ready[1 - r.me] && !r.ready[r.me] && <p>Ready for a rematch?</p>}
        <button
          className="btn primary"
          disabled={r.ready[r.me]}
          onClick={() => socket.emit("ready", r.round)}
        >
          <Repeat />
          {r.ready[r.me] ? "Rematch requested" : "Rematch"}
        </button>
        {played.length > 0 && (
          <div className="actions">
            <button disabled={saving} onClick={download}>
              <Download /> {saving ? "Saving…" : "Save card"}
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
      </div>
    </div>
  );
}
