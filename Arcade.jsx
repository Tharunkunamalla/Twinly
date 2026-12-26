import React, { useState, useEffect, useRef } from "react";
import { Play, ArrowRight, X, RotateCcw } from "lucide-react";
import { modes, evaluate } from "./game";
import Round from "./Round";
const samples = [
  [
    { kind: "spot", scene: 0, q: "Where would you wait for a lost friend?" },
    [0.32, 0.34],
  ],
  [
    {
      kind: "choice",
      q: "Which superpower would you pick?",
      options: ["Flight", "Invisibility", "Teleportation", "Super strength"],
    },
    2,
  ],
  [
    { kind: "time", target: 5, q: "Stop the hidden clock after five seconds." },
    5.23,
  ],
  [{ kind: "maze", q: "Which escape route would you take?" }, 1],
  [
    { kind: "draw", q: "Draw a triangle anywhere on the canvas." },
    [
      [0.49, 0.18],
      [0.26, 0.81],
      [0.7, 0.81],
      [0.49, 0.18],
    ],
  ],
  [
    { kind: "trees", q: "Plant three trees in the garden." },
    [
      [0.22, 0.32],
      [0.64, 0.42],
      [0.55, 0.75],
    ],
  ],
  [
    { kind: "pizza", q: "Cut the pizza into two equal halves." },
    [
      [0.22, 0.5],
      [0.78, 0.5],
    ],
  ],
];
function Trial({ m, search, close }) {
  const dialog = useRef();
  const [round, set] = useState(0);
  const [answer, lock] = useState();
  const [data, example] = samples[m],
    challenge = { ...data, m };
  const answers = answer === undefined ? null : [answer, example];
  const r = {
    me: 0,
    names: ["You", "Example"],
    round: 1,
    limit: 1,
    challenge,
    answers,
    trial: true,
    scores: answers ? [evaluate(challenge, ...answers)] : [],
  };
  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={modes[m] + " preview"}
      className="trial panel"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div>
        <button className="close" aria-label="Close preview" onClick={close}>
          <X />
        </button>
        <Round
          key={round}
          r={r}
          socket={{
            emit: (event, match, id, v) => {
              if (event === "answer") lock(v);
            },
          }}
        />
        {answers && (
          <div className="actions">
            <button
              onClick={() => {
                lock(undefined);
                set(round + 1);
              }}
            >
              <RotateCcw size={17} /> Retry
            </button>
            <button className="btn primary" onClick={() => search(m)}>
              Play online <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
export default function Arcade({ search, presence, descriptions }) {
  function activity(i) {
    const g = presence?.games[i];
    return g
      ? g.waiting + " waiting · " + g.playing + " playing"
      : "Connecting…";
  }
  const [trial, select] = useState(null);
  return (
    <section id="games" aria-labelledby="games-title">
      <div className="ticketGrid">
        <div className="ticketIntro">
          <label>01 / THE GAMES</label>
          <h2 id="games-title">Play online.</h2>
          <p>
            {presence?.online ?? "…"} online · Pick a game for 10 rounds with a
            stranger.
          </p>
          <button className="mix" onClick={() => search(-1)}>
            Mixed games <ArrowRight size={16} /> <small>{activity(-1)}</small>
          </button>
        </div>
        {modes.map((name, i) => (
          <div key={name} className="ticket">
            <button
              className="matchGame"
              onClick={() => search(i)}
              aria-label={"Play " + name + " online"}
            >
              <span
                className="ticketArt"
                style={{
                  backgroundPosition:
                    ((i % 4) * 100) / 3 + "% " + (i < 4 ? 0 : 100) + "%",
                }}
              />
              <span className="ticketBody">
                <b>{name}</b>
                <span>{descriptions[i]}</span>
                <small>{activity(i)}</small>
              </span>
            </button>
            <button
              className="stub"
              aria-label={"Try " + name + " solo"}
              onClick={() => select(i)}
            >
              <Play size={15} fill="currentColor" />
              Solo
            </button>
          </div>
        ))}
      </div>
      {trial !== null && (
        <Trial m={trial} search={search} close={() => select(null)} />
      )}
    </section>
  );
}
