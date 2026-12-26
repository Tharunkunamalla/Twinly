import { Theme, Mascots } from "./Sky";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowRight,
  LockKeyhole,
  Users,
  Hash,
  UserRound,
  Sparkles,
  Link2,
  Copy,
  X,
} from "lucide-react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "./style.css";
import Home, { Logo } from "./Home";
import Round, { History } from "./Round";
import Result from "./Result";
import { counts, modes } from "./game";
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
function RoomTicket() {
  return (
    <div className="roomTicket">
      <div className="ticketScene" aria-hidden="true">
        <b>
          Two minds.
          <br />
          One game<span>.</span>
        </b>
        <div className="ticketPair">
          <Sparkles />
          <Mascots compact />
          <Sparkles />
        </div>
      </div>
      <div className="ticketStub">
        <span>
          <LockKeyhole size={15} />
          Private room
        </span>
        <span>
          <Users size={16} />2 players
        </span>
      </div>
    </div>
  );
}
function RoomLobby({ room }) {
  return (
    <div className="roomBody">
      <h1>
        Room ready<span>.</span>
      </h1>
      <p>
        Send your friend the code or invite link. The game starts when they
        join.
      </p>
      <button
        className="copyCode"
        onClick={() => copy(room.code)}
        aria-label={"Copy room code " + room.code}
      >
        <span>Room code</span>
        <b>{room.code}</b>
        <Copy size={20} />
      </button>
      <div className="roomStatus" role="status">
        <i />
        Waiting for a friend · {room.limit ? room.limit + " rounds" : "Endless"}
      </div>
      <button
        className="btn primary"
        onClick={() => copy(location.origin + "/?room=" + room.code)}
      >
        <Link2 size={20} />
        Copy invite link
      </button>
    </div>
  );
}
function App() {
  const [page, go] = useState(invite ? "join" : ""),
    [name, nick] = useState(localStorage.nick || ""),
    [code, change] = useState(invite),
    [type, pick] = useState(1),
    [presence, setPresence] = useState(null),
    [hostLimit, setHostLimit] = useState(null),
    [game, choose] = useState(-1),
    [r, state] = useState(null);
  function open(p) {
    go(p);

    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function reset() {
    state(null);
    history.replaceState(null, "", "/");
    change("");
    open("");
  }
  useEffect(() => {
    socket.on("presence", setPresence);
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
      if (!self) toast("The other player left.");
    });
    socket.on("disconnect", () => {
      setPresence(null);
      reset();
      toast.error("Connection lost. Reconnecting…");
    });
    socket.on("connect_error", () =>
      toast.error("Trying to reach the server…", { id: "net" }),
    );
    socket.connect();
  }, []);
  useEffect(() => {
    setHostLimit(null);
    if (page !== "join" || r || !/^[A-F0-9]{6}$/i.test(code)) return;
    let current = true;
    socket.emit("roomLength", code.toUpperCase(), (limit) => {
      if (current) setHostLimit(limit);
    });
    return () => {
      current = false;
    };
  }, [page, code, r]);
  function search(mode) {
    if (!socket.connected) return toast.error("Connecting… Try again shortly.");
    choose(mode);
    open("online");
    socket.emit("enter", {
      mode,
      recent: JSON.parse(localStorage.recent || "[]"),
    });
  }
  const searching = page === "online" && (!r || r.phase === "search");
  function enter(e) {
    e.preventDefault();
    if (!socket.connected) return toast.error("Connecting… Try again shortly.");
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
  const joining = page === "join";
  const setup = (!r && (joining || page === "create")) || r?.phase === "lobby";
  if (!page) return <Home {...{ open, search, presence }} />;
  return (
    <div className={setup ? "landing roomPage" : "app"}>
      <header>
        <Logo />
        <div className="ml-auto mr-4">
          <Theme />
        </div>
        {!searching && (
          <button onClick={() => (r ? socket.emit("leave") : reset())}>
            <X size={18} />
            {r ? (setup ? "Leave room" : "Leave game") : "Cancel"}
          </button>
        )}
      </header>
      <div
        className={setup ? "roomCard pop" : "panel pop"}
        key={r?.phase === "result" ? "result" : r?.round || page}
      >
        {setup && <RoomTicket />}
        {searching ? (
          <div role="status" className="grid justify-items-center gap-4">
            <Mascots compact />
            <strong>{modes[game] ?? "Mixed games"} · 10 rounds</strong>
            <h3>Finding a player…</h3>
            <p>
              Play starts automatically when someone else picks{" "}
              {modes[game] ?? "mixed games"}.
            </p>
            <small>
              {presence?.online ?? "…"} online ·{" "}
              {presence?.games[game].playing ?? 0} playing this game
            </small>
            <button
              className="btn outline"
              onClick={() => socket.emit("leave")}
            >
              Cancel search
            </button>
          </div>
        ) : !r ? (
          <form className="roomBody" onSubmit={enter}>
            <h1>
              {joining ? "Join a room" : "Create a room"}
              <span>.</span>
            </h1>
            <p>
              {joining
                ? "Enter the code your friend shared with you."
                : "Choose your rounds, then invite a friend."}
            </p>
            <label>
              Nickname
              <span className="roomField">
                <UserRound size={19} />
                <input
                  placeholder="Your nickname"
                  autoComplete="nickname"
                  maxLength={18}
                  value={name}
                  onChange={(e) => nick(e.target.value)}
                />
              </span>
            </label>
            {joining ? (
              <label>
                Room code
                <span className="roomField">
                  <Hash size={19} />
                  <input
                    className="roomKey"
                    placeholder="6-character code"
                    autoComplete="off"
                    spellCheck={false}
                    value={code.toUpperCase()}
                    maxLength={6}
                    onChange={(e) => change(e.target.value.toUpperCase())}
                  />
                </span>
                {hostLimit != null && (
                  <small role="status">
                    Host selected{" "}
                    {hostLimit ? hostLimit + " rounds" : "Endless"}
                  </small>
                )}
              </label>
            ) : (
              <fieldset>
                <legend>Number of rounds</legend>
                <div className="roundOptions">
                  {counts.map((n, i) => (
                    <label key={n}>
                      <input
                        type="radio"
                        name="rounds"
                        className="sr-only"
                        checked={type === i}
                        onChange={() => pick(i)}
                      />
                      <span>{n || "Endless"}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <button className="btn primary">
              {joining ? "Join room" : "Create room"}
              <ArrowRight size={19} />
            </button>
            <div className="roomSwitch">
              {joining ? "Hosting instead?" : "Have a code?"}{" "}
              <button
                type="button"
                onClick={() => {
                  if (joining) history.replaceState(null, "", "/");
                  open(joining ? "create" : "join");
                }}
              >
                {joining ? "Create a room" : "Join a room"}
              </button>
            </div>
          </form>
        ) : r.phase === "lobby" ? (
          <RoomLobby room={r} />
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
