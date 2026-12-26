import React, { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Gamepad2,
  Link2,
  MapPin,
  Palette,
  Timer,
  Pencil,
  Route,
  Sofa,
  Pizza,
  Plus,
  Users,
  Menu,
  X,
  Asterisk,
} from "lucide-react";
import Orbit from "./Orbit";
import Daily from "./Daily";
import { modes } from "./game";
export const icons = [MapPin, Palette, Timer, Route, Pencil, Sofa, Pizza];
const descriptions = [
  "Hide a bedroom key or choose a cinema seat from different angles. Closer pins score higher.",
  "Pick a colour or a superpower from the same options. Only identical picks match.",
  "Stop a hidden clock after ten seconds. Compare your timing down to a hundredth of a second.",
  "Trace a path around rocks or choose a maze exit. See where your routes split.",
  "Sketch a circle, a triangle or a missing butterfly wing. Overlay both drawings to compare size and shape.",
  "Plant three trees or furnish a room. Compare where each object ended up.",
  "Halve a pizza, fill a glass or find the centre by eye. Compare cuts, levels and distances.",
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
    "Both answers appear once you’ve each finished that round. Keep playing at your own pace and review comparisons later.",
  ],
  [
    "What does our score mean?",
    "Each reveal explains the comparison. Mind Sync averages rounds with two valid answers. Two people can agree even if both miss the target. It’s a game for fun, not a psychological test.",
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
            Two people. Seven mini-games. No talking.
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
            const Icon = icons[i % modes.length];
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
        <h2>Seven ways to sync.</h2>
        <div className="tiles">
          {modes.map((s, i) => {
            const Icon = icons[i];
            return (
              <article
                key={s}
                style={
                  i === 6 ? { gridColumn: "1 / -1", background: "#ffe0b9" } : {}
                }
              >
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
              "Play timed challenges independently. Lock in to move straight to the next one.",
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
