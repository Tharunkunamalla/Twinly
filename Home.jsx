import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Palette,
  Timer,
  Pencil,
  Route,
  Sofa,
  Pizza,
  Plus,
  Menu,
  X,
} from "lucide-react";
import { Theme } from "./Sky";
import Showcase from "./Showcase";
import "@fontsource/archivo-black/latin-400.css";
import "./landing.css";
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
  const [active, setActive] = useState("top");
  useEffect(() => {
    const update = () =>
      setActive(
        ["faq", "daily", "how", "games", "top"].find(
          (id) =>
            document.getElementById(id)?.getBoundingClientRect().top <=
            innerHeight * 0.38,
        ) || "top",
      );
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div className="landing">
      <div className="signals" id="top">
        <span>
          <i />
          Free to play
        </span>
        <span>
          2 players <b>✳</b> 7 mini-games <b>✳</b> 1 sync score
        </span>
        <a href="#daily">Daily challenge ↗</a>
      </div>
      <header>
        <Logo />
        <nav className={menu ? "show" : ""} onClick={() => toggle(false)}>
          <a
            href="#top"
            aria-current={active === "top" ? "location" : undefined}
          >
            Home
          </a>
          <a
            href="#games"
            aria-current={active === "games" ? "location" : undefined}
          >
            Games
          </a>
          <a
            href="#how"
            aria-current={active === "how" ? "location" : undefined}
          >
            How it works
          </a>
          <a
            href="#daily"
            aria-current={active === "daily" ? "location" : undefined}
          >
            Daily
          </a>
          <a
            href="#faq"
            aria-current={active === "faq" ? "location" : undefined}
          >
            FAQ
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <Theme />
          <button className="joinTop" onClick={() => open("join")}>
            Join room
          </button>
          <button className="btn dark" onClick={() => open("create")}>
            Play now <ArrowUpRight size={19} />
          </button>
          <button
            className="md:hidden"
            aria-expanded={menu}
            aria-label="Toggle menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <Showcase open={open} />
      <Arcade open={open} descriptions={descriptions} />
      <div className="black">
        <section id="how">
          <label>02 / HOW IT WORKS</label>
          <h2>How it works.</h2>
          <div className="tiles">
            {[
              "Pick a length and send your private link to one other player.",
              "Play timed challenges independently. Lock in to move straight to the next one.",
              "Reveal each match, share your final score or run it back.",
            ].map((s, i) => (
              <div key={s}>
                <span className="stepNum">0{i + 1}</span>
                <h3>{["Invite", "Decide", "Compare"][i]}</h3>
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
        <h2>Questions?</h2>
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
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
