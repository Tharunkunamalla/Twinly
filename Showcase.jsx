import React, { useEffect, useRef, useState } from "react";
import { Mascots } from "./Sky";
import {
  ArrowDown,
  ArrowUpRight,
  Link2,
  RotateCcw,
  MousePointer2,
} from "lucide-react";
import { evaluate } from "./game";
import { sceneStyle } from "./catalog";

function Example() {
  const [pin, choose] = useState();
  const friend = [0.34, 0.45];
  return (
    <div className="example">
      <div className="micro">SameSpot / Solo preview</div>
      <h3>Where would you meet?</h3>
      <button
        className="station"
        tabIndex={-1}
        aria-label="Choose a meeting spot in the station"
        style={sceneStyle(0)}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          choose(
            e.detail
              ? [
                  (e.clientX - box.left) / box.width,
                  (e.clientY - box.top) / box.height,
                ]
              : [0.5, 0.5],
          );
        }}
      >
        {pin &&
          [pin, friend].map(([x, y], i) => (
            <i key={i} style={{ left: x * 100 + "%", top: y * 100 + "%" }} />
          ))}
      </button>
      <div className="answerLine" aria-live="polite">
        {pin ? (
          <>
            <span>
              <b>{evaluate({ kind: "spot" }, pin, friend).value}% sync</b> · You
              vs example
            </span>
            <button onClick={() => choose(null)}>
              <RotateCcw size={15} /> Retry
            </button>
          </>
        ) : (
          <span>
            <MousePointer2 size={17} /> Tap the station to compare with a sample
            pick.
          </span>
        )}
      </div>
    </div>
  );
}
export default function Showcase({ open, presence }) {
  const ref = useRef();
  useEffect(() => {
    const wrap = ref.current,
      stage = wrap.firstElementChild;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const example = stage.querySelector(".example");
    let frame;
    const measure = () => {
      const title = stage.querySelector(".wordmark");
      stage.style.setProperty(
        "--stretch",
        innerWidth < 768
          ? 1
          : Math.min(1.17, stage.clientWidth / title.offsetWidth),
      );
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(stage);
    const clamp = (n) => Math.min(1, Math.max(0, n));
    const update = () => {
      frame = 0;
      const rect = wrap.getBoundingClientRect();
      const p = reduced.matches
        ? 0
        : clamp(
            (parseFloat(getComputedStyle(stage).top) - rect.top) /
              Math.max(1, rect.height - stage.offsetHeight),
          );
      const t = clamp(p * 1.36);
      const mobile = innerWidth < 768;
      stage.style.setProperty("--progress", t);
      stage.style.setProperty("--reveal", clamp((p - 0.43) * 2.8));
      stage.style.setProperty("--fade", clamp(1 - p * 4));
      stage.style.setProperty("--zoom", 1 - t * (mobile ? 0.68 : 0.6));
      stage.style.setProperty("--shift", t * (mobile ? 6 : 4) + "vw");
      const active = p > 0.57 || reduced.matches;
      example.inert = !active;
      example
        .querySelectorAll("button")
        .forEach((btn) => (btn.tabIndex = active ? 0 : -1));
    };
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    reduced.addEventListener("change", scroll);
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      reduced.removeEventListener("change", scroll);
    };
  }, []);
  return (
    <main className="showcase" ref={ref}>
      <div className="stickyGame">
        <div className="micro eyebrow">
          <i />
          <i /> {presence ? presence.online + " online" : "Connecting…"} ·
          Two-player mind sync
        </div>
        <div className="windowChrome" aria-hidden="true">
          <div className="micro">
            <i />
            <i />
            <i /> twinly / practice room
          </div>
        </div>
        <div className="wordmark">
          <h1>
            <span>Two minds.</span> <span>One game.</span>{" "}
            <span>
              In sync?
              <svg aria-hidden viewBox="0 0 540 35">
                <path
                  d="M6 27 Q185 -5 531 14 Q280 9 105 30"
                  stroke="currentColor"
                  strokeWidth="7"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <Mascots />
        </div>
        <Example />
        <div className="heroFoot">
          <p>
            Play with a stranger or a friend.
            <br />
            See how often you think alike.
          </p>
          <div className="actions">
            <button className="btn primary" onClick={() => open("create")}>
              Create room <ArrowUpRight />
            </button>
            <button className="btn outline" onClick={() => open("join")}>
              <Link2 size={20} /> Join room
            </button>
          </div>
          <a href="#games" className="micro scrollDown">
            <ArrowDown size={20} /> Play online
          </a>
        </div>
      </div>
    </main>
  );
}
