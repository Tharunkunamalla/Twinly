import React, { useEffect, useRef, useState } from "react";
import { Moon, Sun, MousePointer2 } from "lucide-react";
import Orbit from "./Orbit";
export function Theme() {
  const [dark, set] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  function toggle() {
    document.documentElement.dataset.theme = localStorage.twinlyTheme = dark
      ? "light"
      : "dark";
    set(!dark);
  }
  return (
    <button
      className="themeSwitch"
      aria-label={"Switch to " + (dark ? "light" : "dark") + " theme"}
      onClick={toggle}
    >
      {dark ? <Sun size={21} /> : <Moon size={21} />}
    </button>
  );
}
// Key out only the connected studio backdrop, keeping the mascots' white eyes.
let ready;
function texture() {
  return (ready ??= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { width: w, height: h } = img;
      const source = document.createElement("canvas");
      source.width = w;
      source.height = h;
      const ctx = source.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const frame = ctx.getImageData(0, 0, w, h),
        d = frame.data;
      const stack = new Int32Array(w * h);
      let n = 0;
      const visit = (i) => {
        if (i < 0 || i >= w * h || !d[i * 4 + 3]) return;
        const k = 4 * i;
        const white = Math.min(d[k], d[k + 1], d[k + 2]);
        if (white < 86) return;
        d[k + 3] = 0;
        stack[n++] = i;
      };
      visit(0);
      for (let j = 0; j < n; j++) {
        const i = stack[j];
        visit(i - 1);
        visit(i + 1);
        visit(i - w);
        visit(i + w);
      }
      for (let j = 0; j < n; j++) {
        const i = 4 * stack[j];
        const alpha = Math.min(
          1,
          (245 - Math.min(d[i], d[i + 1], d[i + 2])) / 158,
        );
        if (alpha <= 0) continue;
        for (let k = i; k < i + 3; k++) d[k] = 255 - (255 - d[k]) / alpha;
        d[i + 3] = 255 * alpha;
      }
      ctx.putImageData(frame, 0, 0);
      resolve(source);
    };
    img.src = "/duo.png";
  }));
}
export function Mascots({ compact = false }) {
  const ref = useRef();
  useEffect(() => {
    texture().then((source) => {
      ref.current?.querySelectorAll("canvas").forEach((el, i) => {
        const w = source.width / 2,
          h = source.height;
        el.width = w;
        el.height = h;
        el.getContext("2d").drawImage(source, w * i, 0, w, h, 0, 0, w, h);
      });
    });
  }, []);
  return (
    <div
      ref={ref}
      className={compact ? "miniDuo" : "friends"}
      aria-hidden="true"
    >
      {[0, 1].map((i) => (
        <div key={i} className={"buddy buddy" + i}>
          <canvas />
          {!compact && (
            <span>
              <MousePointer2 fill="currentColor" />
              {i ? "Friend" : "You"}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
export default function Sky() {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function render() {
      frame = null;
      const amount = media.matches
        ? 0
        : Math.min(
            el.offsetHeight,
            Math.max(0, -el.getBoundingClientRect().top),
          );
      el.style.setProperty("--travel", amount + "px");
      el.style.setProperty("--offset", amount + "px");
      el.style.setProperty("--turn", amount * 0.04 + "deg");
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    render();
    window.addEventListener("scroll", scroll, { passive: true });
    media.addEventListener("change", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      media.removeEventListener("change", scroll);
    };
  }, []);
  return (
    <div ref={ref} className="skyStage" aria-hidden="true">
      <div className="sky" />
      <div className="dust" />
      <div className="constellation">
        <div className="ellipse" />
        <div className="ellipse second" />
        <Mascots />
        <Orbit />
      </div>
    </div>
  );
}
