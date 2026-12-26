import React, { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Gamepad2,
  Link2,
  MapPin,
  Palette,
  Timer,
  Brain,
  Pencil,
  Hash,
  Plus,
  Users,
  Menu,
  X,
  Asterisk,
} from "lucide-react";
import Orbit from "./Orbit";
import Daily from "./Daily";
import { modes } from "./game";
export const icons = [MapPin, Palette, Timer, Brain, Pencil, Hash];
const descriptions = [
  "Tap the same scene. How close are your picks?",
  "Pick a colour for a feeling and compare shades.",
  "Count in your head and stop the hidden clock.",
  "Type the first word that comes to mind.",
  "Sketch the same prompt and overlay your lines.",
  "Choose a number. Every digit of distance counts.",
];
const faq = [
  [
    "Who can I play with?",
    "Invite a friend, partner or family member. Each of you needs a browser and the same room link or code.",
  ],
  [
    "How long does a match take?",
    "Choose 5, 10 or 20 rounds, or keep going in Endless. A quick game usually takes a couple of minutes.",
  ],
  [
    "Can my friend see my answers?",
    "Only once you both lock in. You’ll see the two answers and a sync score together.",
  ],
  [
    "What does our score mean?",
    "Your Mind Sync is the average match across all rounds. It’s a game for fun, not a psychological test.",
  ],
];
export function Logo() {
  return (
    <a className="logo" href="/">
      <img src="/twin.svg" alt="" />
      twinly
    </a>
  );
}
export default function Home({ open }) {
  const [menu, toggle] = useState(false);
  return (
    <>
      <header>
        <Logo />
        <nav className={menu ? "show" : ""} onClick={() => toggle(false)}>
          <a href="#games">Games</a>
          <a href="#how">How it works</a>
          <a href="#daily">Daily</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="flex gap-3">
          <button className="btn dark" onClick={() => open("create")}>
            Play now <ArrowUpRight size={19} />
          </button>
          <button
            className="md:hidden"
            aria-label="Toggle menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="hero">
        <Orbit />
        {[0, 1].map((i) => (
          <div key={i} className={"pet p" + i}>
            <div className="fur" />
            <svg
              viewBox="0 0 80 70"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            >
              <path d="M10 53l24 3M22 18l23 18M62 6l2 19" />
            </svg>
          </div>
        ))}
        <div className="relative copy">
          <span className="pill">
            <Users size={17} /> A two-player game
          </span>
          <h1>
            How in sync
            <br />
            are{" "}
            <em>
              you?
              <svg viewBox="0 0 300 31">
                <path
                  d="M5 24 Q115 -5 294 13 Q145 10 39 28"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </em>
          </h1>
          <p>
            Two people. Six mini-games. No talking.
            <br />
            Find out how alike you really think.
          </p>
          <div className="actions">
            <button className="btn primary" onClick={() => open("create")}>
              <Gamepad2 /> Create room <ArrowRight size={20} />
            </button>
            <button className="btn outline" onClick={() => open("join")}>
              <Link2 size={21} /> Join room
            </button>
          </div>
          <small>
            Free to play <b>•</b> No sign-up needed
          </small>
        </div>
      </main>
      <div className="strip">
        <div>
          {[...modes, ...modes, ...modes].map((s, i) => {
            const Icon = icons[i % 6];
            return (
              <span key={i}>
                <Icon />
                {s}
                <Asterisk />
              </span>
            );
          })}
        </div>
      </div>
      <section id="games">
        <label>01 / THE GAMES</label>
        <h2>Six ways to sync.</h2>
        <div className="tiles">
          {modes.map((s, i) => {
            const Icon = icons[i];
            return (
              <article key={s}>
                <Icon size={38} />
                <h3>{s}</h3>
                <p>{descriptions[i]}</p>
              </article>
            );
          })}
        </div>
      </section>
      <div className="black">
        <section id="how">
          <label>02 / HOW IT WORKS</label>
          <h2>Put your minds to the test.</h2>
          <div className="tiles">
            {[
              "Pick a length and send your private link to one other player.",
              "Play the same prompts in secret. Lock in when you’re happy.",
              "Reveal each match, share your final score or run it back.",
            ].map((s, i) => (
              <div key={s}>
                <h3>
                  {i + 1}. {["Invite", "Decide", "Compare"][i]}
                </h3>
                <p>{s}</p>
              </div>
            ))}
          </div>
          <button className="btn primary mt-10" onClick={() => open("create")}>
            Create room <ArrowRight />
          </button>
        </section>
      </div>
      <Daily />
      <section id="faq">
        <label>03 / FAQ</label>
        <h2>Curious?</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer>
        <Logo />
        <a href="#">Back to top ↑</a>
      </footer>
    </>
  );
}
