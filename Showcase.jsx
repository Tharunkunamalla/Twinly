import React from "react";
import { Mascots } from "./Sky";
import { ArrowUpRight, Gamepad2, MousePointer2 } from "lucide-react";

function Playground() {
  return (
    <div className="playground" aria-hidden="true">
      <svg className="trail" viewBox="0 0 600 560" fill="none">
        <path
          d="M-10 384 C62 517 239 493 185 417 S16 519 279 316 S626 96 526 77 S433 244 625 168"
          stroke="currentColor"
          strokeWidth="3"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
        <path
          d="M58 104l-22 -11 M77 83L62 57 M104 73L99 48 M516 475l16 23 M540 456l26 11 M553 430l27 1"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          id="glint"
          d="M0 -33Q4 -4 28 0Q4 4 0 33Q-4 4 -28 0Q-4 -4 0 -33"
          fill="currentColor"
          transform="translate(0 -60)"
        />
        <use href="#glint" transform="translate(378 125)" color="#ff711e" />
        <use href="#glint" transform="translate(317 92) scale(.5)" />
        <use
          href="#glint"
          transform="translate(78 408) scale(.7)"
          color="#763cff"
        />
        <use href="#glint" transform="translate(123 401) scale(.38)" />
      </svg>
      <Mascots />
      <span className="playerTag violet">
        <MousePointer2 />
        Player 1
      </span>
      <span className="playerTag orange">
        <MousePointer2 />
        Player 2
      </span>
    </div>
  );
}
export default function Showcase({ open, presence }) {
  return (
    <main className="showcase">
      <div className="liveCount">
        <i />
        {presence ? presence.online + " online" : "Connecting…"}
      </div>
      <h1>
        Two minds.
        <br />
        One game.
        <br />
        <em>
          In sync?
          <svg aria-hidden="true" viewBox="0 0 540 35">
            <path
              d="M6 27 Q185 -5 531 14 Q280 9 105 30"
              stroke="var(--pop)"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </em>
      </h1>
      <Playground />
      <div className="heroActions">
        <p>
          Seven mini-games. No talking. See how often you and another player
          think alike.
        </p>
        <div className="actions">
          <a className="btn primary" href="#games">
            <Gamepad2 />
            Play online
          </a>
          <button className="btn outline" onClick={() => open("create")}>
            Create room <ArrowUpRight size={19} />
          </button>
        </div>
        <div className="inviteLine">
          Have a code? <button onClick={() => open("join")}>Join room</button>
        </div>
      </div>
    </main>
  );
}
