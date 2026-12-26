import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  X,
  RotateCcw,
} from "lucide-react";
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
function Trial({ m, open, close }) {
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
            <button className="btn primary" onClick={() => open("create")}>
              Create room <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
export default function Arcade({ open, descriptions }) {
  const [trial, select] = useState(null);
  const rail = useRef();
  const [edges, mark] = useState([true, false]);
  function sync() {
    const el = rail.current;
    mark([
      el.scrollLeft < 2,
      el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    ]);
  }
  useEffect(() => {
    const ro = new ResizeObserver(sync);
    ro.observe(rail.current);
    return () => ro.disconnect();
  }, []);
  function move(direction) {
    const [a, b] = rail.current.children;
    rail.current.scrollBy({ left: (b.offsetLeft - a.offsetLeft) * direction });
  }
  return (
    <section id="games">
      <label>01 / THE GAMES</label>
      <div className="railHead">
        <h2>Seven ways to sync.</h2>
        <div className="actions">
          {[ArrowLeft, ArrowRight].map((Icon, i) => (
            <button
              key={i}
              disabled={edges[i]}
              aria-label={i ? "Next games" : "Previous games"}
              onClick={() => move(i ? 1 : -1)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      <div className="rail" ref={rail} onScroll={sync}>
        {modes.map((s, i) => (
          <button
            key={s}
            className="gameCard"
            onClick={() => select(i)}
            aria-label={"Try " + s}
          >
            <div className="cover">
              <div
                style={{
                  backgroundPosition:
                    ((i % 4) * 100) / 3 + "% " + (i < 4 ? 0 : 100) + "%",
                }}
              />
            </div>
            <div className="cardText">
              <h3>
                {s}
                <ArrowUpRight />
              </h3>
              <p>{descriptions[i]}</p>
            </div>
          </button>
        ))}
      </div>
      {trial !== null && (
        <Trial m={trial} open={open} close={() => select(null)} />
      )}
    </section>
  );
}
