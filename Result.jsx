import React, { useState, useEffect } from "react";
import { storyCard } from "./story";
import toast from "react-hot-toast";
import { Download, Repeat, Share2, Copy } from "lucide-react";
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
  const [card, setCard] = useState(null);
  const [attempt, retry] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [fallback, showFallback] = useState(false);
  // Prepare the file before the tap so native sharing keeps user activation.
  useEffect(() => {
    if (!played.length) return;
    let active = true;
    storyCard({
      names,
      title,
      total,
      rows,
      played: played.length,
      rounds: r.round,
    })
      .then((blob) => {
        if (active)
          setCard(new File([blob], "twinly-story.png", { type: "image/png" }));
      })
      .catch(() => {
        if (active) setCard(false);
      });
    return () => {
      active = false;
    };
  }, [r.match, attempt]);

  async function share() {
    const data = { files: [card] };
    try {
      if (!navigator.share || !navigator.canShare?.(data)) {
        showFallback(true);
        return;
      }
      setSharing(true);
      await navigator.share(data);
    } catch (error) {
      if (error.name !== "AbortError") showFallback(true);
    } finally {
      setSharing(false);
    }
  }

  async function copyImage() {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": card }),
      ]);
      toast.success("Card copied. Paste it into a chat.");
    } catch {
      toast.error("Could not copy the image. Try Save card.");
    }
  }

  function download() {
    const url = URL.createObjectURL(card);
    const a = document.createElement("a");
    a.download = card.name;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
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
        <div className="scoreButtons">
          {played.length > 0 &&
            (card === false ? (
              <button
                className="btn primary"
                onClick={() => {
                  setCard(null);
                  retry((n) => n + 1);
                }}
              >
                Retry card
              </button>
            ) : (
              <button
                className="btn primary"
                disabled={!card || sharing}
                onClick={share}
              >
                <Share2 size={19} />
                {sharing ? "Sharing…" : card ? "Share card" : "Preparing…"}
              </button>
            ))}
          <button
            className={played.length ? "btn outline" : "btn primary"}
            disabled={r.ready[r.me]}
            onClick={() => socket.emit("ready", r.round)}
          >
            <Repeat />
            {r.ready[r.me] ? "Requested" : "Rematch"}
          </button>
        </div>
        {fallback && (
          <div className="shareHelp" role="status">
            Image sharing is unavailable here. Save the card or try your phone’s
            browser.
            {navigator.clipboard?.write && window.ClipboardItem && (
              <button onClick={copyImage}>
                <Copy size={16} />
                Copy image
              </button>
            )}
          </div>
        )}
        {played.length > 0 && (
          <div className="actions">
            <button disabled={!card} onClick={download}>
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
              <Copy /> Copy result
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
