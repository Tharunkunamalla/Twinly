import { Theme, Mascots } from "./Sky";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import toast, { Toaster } from "react-hot-toast";
import { ArrowRight, ChevronDown, Check, Copy, X } from "lucide-react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "./style.css";
import Home, { Logo } from "./Home";
import Round, { History } from "./Round";
import Result from "./Result";
import { lengths, counts } from "./game";
const socket = io({ autoConnect: false });
const invite = new URLSearchParams(location.search).get("room") || "";
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success("Copied!");
  } catch {
    window.prompt("Copy this text", value);
  }
}
function App() {
  const [page, go] = useState(invite ? "join" : ""),
    [name, nick] = useState(localStorage.nick || ""),
    [code, change] = useState(invite),
    [type, pick] = useState(1),
    [dropdown, toggle] = useState(false),
    [r, state] = useState(null);
  function open(p) {
    go(p);
    toggle(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function reset() {
    state(null);
    history.replaceState(null, "", "/");
    change("");
    open("");
  }
  useEffect(() => {
    socket.on("problem", (s) => toast.error(s));
    socket.on("state", (next) =>
      state((old) => ({
        ...next,
        until: performance.now() + next.remaining,
        history: old?.match === next.match ? old.history : [],
      })),
    );
    socket.on("comparison", (item) => {
      state((old) => (old ? { ...old, history: [...old.history, item] } : old));
    });
    socket.on("ended", (self) => {
      reset();
      if (!self) toast("Your friend left the room.");
    });
    socket.on("disconnect", () => {
      reset();
      toast.error("Connection lost. Please start a new room.");
    });
    socket.on("connect_error", () =>
      toast.error("Trying to reach the server…", { id: "net" }),
    );
  }, []);
  useEffect(() => {
    if (page) socket.connect();
  }, [page]);
  function enter(e) {
    e.preventDefault();
    if (!name.trim()) return toast.error("Enter your nickname.");
    if (page === "join" && !/^[A-F0-9]{6}$/i.test(code))
      return toast.error("Enter a six-character room code.");
    localStorage.nick = name.trim();
    socket.emit("enter", {
      name,
      code: page === "join" ? code.toUpperCase() : "",
      type,
      recent: JSON.parse(localStorage.recent || "[]"),
    });
  }
  if (!page) return <Home open={open} />;
  return (
    <div className="app">
      <header>
        <Logo />
        <div className="ml-auto mr-4">
          <Theme />
        </div>
        <button onClick={() => (r ? socket.emit("leave") : reset())}>
          <X size={18} />
          {r ? "Leave room" : "Cancel"}
        </button>
      </header>
      <div
        className="panel pop"
        key={r?.phase === "result" ? "result" : r?.round || page}
      >
        {!r ? (
          <form onSubmit={enter}>
            <Mascots compact />
            <h3>{page === "join" ? "Join a room" : "Create a room"}</h3>
            <label>
              Nickname
              <input
                placeholder="What should we call you?"
                maxLength={18}
                value={name}
                onChange={(e) => nick(e.target.value)}
              />
            </label>
            {page === "join" ? (
              <label>
                Room code
                <input
                  placeholder="6 characters"
                  value={code}
                  maxLength={6}
                  onChange={(e) => change(e.target.value.toUpperCase())}
                />
              </label>
            ) : (
              <>
                <label>Game length</label>
                <div
                  className="relative"
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                      toggle(false);
                  }}
                  onKeyDown={(e) => e.key === "Escape" && toggle(false)}
                >
                  <button
                    type="button"
                    className="field"
                    aria-expanded={dropdown}
                    onClick={() => toggle(!dropdown)}
                  >
                    {lengths[type]} ·{" "}
                    {counts[type] ? counts[type] + " rounds" : "Unlimited"}
                    <ChevronDown />
                  </button>
                  {dropdown && (
                    <div className="options">
                      {lengths.map((n, i) => (
                        <button
                          type="button"
                          key={n}
                          onClick={() => {
                            pick(i);
                            toggle(false);
                          }}
                        >
                          {n} ·{" "}
                          {counts[i] ? counts[i] + " rounds" : "Unlimited"}
                          {i === type && <Check />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            <button className="btn primary">
              {page === "join" ? "Join room" : "Create room"}
              <ArrowRight />
            </button>
          </form>
        ) : r.phase === "lobby" ? (
          <>
            <Mascots compact />
            <h3>Waiting for a friend…</h3>
            <p>
              Share this code or invite link. The game starts when they join.
            </p>
            <strong className="tracking-widest">{r.code}</strong>
            <button
              className="btn primary"
              onClick={() => copy(location.origin + "/?room=" + r.code)}
            >
              <Copy /> Copy invite link
            </button>
            <small>{lengths[type]} · 1 of 2 players</small>
          </>
        ) : r.phase === "result" ? (
          <Result {...{ r, socket, copy }} />
        ) : r.phase === "review" ? (
          <>
            <h3>Your rounds are complete</h3>
            <p>
              Explore the comparisons below. Your final score appears
              automatically when both players finish.
            </p>
          </>
        ) : (
          <Round key={r.round} {...{ r, socket }} />
        )}
        {r?.history?.length > 0 && <History r={r} />}
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <>
    <App />
    <Toaster position="bottom-center" />
  </>,
);
