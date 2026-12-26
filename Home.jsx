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
  ChevronDown,
} from "lucide-react";
import Sky, { Theme } from "./Sky";
import Arcade from "./Arcade";
import Daily from "./Daily";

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
    <div className="landing">
      <div className="intro">
        <Sky />
        <header>
          <Logo />
          <nav className={menu ? "show" : ""} onClick={() => toggle(false)}>
            <a href="#games">Games</a>
            <a href="#how">How it works</a>
            <a href="#daily">Daily</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Theme />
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
          <div className="relative copy">
            <span className="pill">
              <Users size={17} /> Two-player game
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
              Seven mini-games. Two minds. No hints.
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
        <a className="explore" href="#games">
          Explore games <ChevronDown size={18} />
        </a>
      </div>
      <Arcade open={open} descriptions={descriptions} />
      <div className="black">
        <section id="how">
          <label>02 / HOW IT WORKS</label>
          <h2>From invite to reveal.</h2>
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
    </div>
  );
}
