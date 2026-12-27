import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  ArrowRight,
  MapPin,
  Palette,
  Timer,
  Pencil,
  Route,
  Sofa,
  Pizza,
  Plus,
  MousePointer2,
  Star,
  Heart,
  Zap,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { Theme, Mascots } from "./Sky";
import Showcase from "./Showcase";
import "@fontsource/archivo-black/latin-400.css";
import "./landing.css";
import Arcade from "./Arcade";
import Daily from "./Daily";

export const icons = [MapPin, Palette, Timer, Route, Pencil, Sofa, Pizza];
const descriptions = [
  "Pick a meeting spot in the station.",
  "Choose your favourite superpower.",
  "Stop a hidden clock at five seconds.",
  "Find your way out of a maze.",
  "Sketch a triangle in one stroke.",
  "Plant three trees in a garden.",
  "Slice a pizza into equal halves.",
];
const faq = [
  [
    "Do I need an account?",
    "No. Pick a game to play online, or enter a nickname to create or join a private room.",
  ],
  [
    "Who can I play with?",
    "Pick a game to find a stranger automatically, or create a private room and share the link or code with a friend.",
  ],
  [
    "How long does a match take?",
    "Online matches last 10 rounds. Private rooms offer 5, 10, 15, 20 or endless rounds. A quick game usually takes a couple of minutes.",
  ],
  [
    "Can my friend see my answers?",
    "Both answers appear once you’ve each finished that round. Keep playing at your own pace and review comparisons later.",
  ],
  [
    "What happens if I run out of time?",
    "Twinly submits your latest valid answer when the timer ends. If either player has no valid answer, that round is skipped and won’t affect your score.",
  ],
  [
    "What does our score mean?",
    "Each reveal explains the comparison. Mind Sync averages rounds with two valid answers. Two people can agree even if both miss the target. It’s a game for fun, not a psychological test.",
  ],
];
function HowItWorks({ open }) {
  return (
    <section id="how" aria-labelledby="guideTitle">
      <div className="guideHead">
        <h2 id="guideTitle">
          How it works<span>.</span>
        </h2>
        <button onClick={() => open("create")}>
          Create room <ArrowRight size={18} />
        </button>
      </div>
      <ol>
        <li>
          <div className="miniScene" aria-hidden="true">
            <Mascots compact />
          </div>
          <h3>Find your player</h3>
          <p>
            Pick a game to match online or send a private room link to a friend.
          </p>
        </li>
        <li>
          <div className="miniScene picks" aria-hidden="true">
            <i>
              <Star />
            </i>
            <i>
              <Zap />
            </i>
            <i>
              <Heart />
            </i>
            <MousePointer2 />
            <MousePointer2 />
          </div>
          <h3>Make your pick</h3>
          <p>
            Answer in secret before your timer runs out. Lock in and move on at
            your own pace.
          </p>
        </li>
        <li>
          <div className="miniScene scoreSample" aria-hidden="true">
            <div>
              <b>87%</b> Mind Sync
            </div>
            <Sparkles />
            <Sparkles />
          </div>
          <h3>See your sync</h3>
          <p>
            Compare each round once you’ve both answered. Share your final score
            or play again.
          </p>
        </li>
      </ol>
    </section>
  );
}
export function Logo({ onHome }) {
  return (
    <a
      className="logo"
      href={onHome ? "/" : "#top"}
      onClick={
        onHome
          ? (e) => {
              if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
              e.preventDefault();
              onHome();
            }
          : undefined
      }
    >
      <img src="/twin.svg" alt="" />
      twinly
    </a>
  );
}
function Questions() {
  // The sizing layer reserves the closed rows plus the tallest answer at this width.
  return (
    <div className="faqStack">
      {[false, true].map((sizing) => (
        <div
          key={String(sizing)}
          className={sizing ? "faqSize" : "faqList"}
          aria-hidden={sizing}
        >
          {faq.map(([q, a], i) => (
            <details
              key={q}
              name={sizing ? undefined : "questions"}
              open={!sizing && i === 0}
            >
              <summary>
                {q}
                <Plus aria-hidden="true" size={18} />
              </summary>
              {!sizing && <p>{a}</p>}
            </details>
          ))}
          {sizing && (
            <div>
              {faq.map(([q, a]) => (
                <p key={q}>{a}</p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
function Footer({ open }) {
  return (
    <footer>
      <div className="footerGrid">
        <div className="footerBrand">
          <Logo />
          <p>
            Two minds. One game.
            <br />
            In sync<span>?</span>
          </p>
        </div>
        <div className="footerLinks">
          <h3>Play</h3>
          <a href="#games">Play online</a>
          <button onClick={() => open("create")}>Create room</button>
          <button onClick={() => open("join")}>Join room</button>
        </div>
        <div className="footerLinks">
          <h3>Explore</h3>
          <a href="#how">How it works</a>
          <a href="#daily">Daily challenge</a>
          <a href="#faq">FAQ</a>
        </div>
        <div className="footerArt" aria-hidden="true">
          <Sparkles />
          <Mascots compact />
          <Sparkles />
        </div>
      </div>
      <div className="footerBase">
        <span>© {new Date().getFullYear()} Twinly</span>
        <a href="#top">
          Back to top <ArrowUp size={17} />
        </a>
      </div>
    </footer>
  );
}
export default function Home({ open, search, presence }) {
  const [menu, toggle] = useState(false);
  const [active, setActive] = useState("top");
  useEffect(() => {
    const update = () =>
      setActive(
        window.scrollY + innerHeight >=
          document.documentElement.scrollHeight - 2
          ? "faq"
          : ["faq", "daily", "how", "games", "top"].find(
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
    <div className="landing" id="top">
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
          <button
            className="btn dark"
            onClick={() => document.getElementById("games").scrollIntoView()}
          >
            Play online <ArrowUpRight size={19} />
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
      <Showcase open={open} presence={presence} />
      <Arcade {...{ open, search, presence }} descriptions={descriptions} />
      <HowItWorks open={open} />
      <Daily />
      <section id="faq" aria-labelledby="faqTitle">
        <div className="faqIntro">
          <div aria-hidden="true" className="bubbles">
            <span>?</span>
            <span>!</span>
          </div>
          <h2 id="faqTitle">
            Common
            <br /> questions<span>.</span>
          </h2>
        </div>
        <Questions />
      </section>
      <Footer open={open} />
    </div>
  );
}
