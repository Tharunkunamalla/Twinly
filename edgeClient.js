// Mirror the match event interface over a same-origin Cloudflare WebSocket.
export function edgeClient(visitor) {
  const handlers = new Map();
  let ws,
    lookup,
    delay = 1000;
  function send(args) {
    ws.send(JSON.stringify(args));
  }
  function connect() {
    ws = new WebSocket(
      "wss://" + location.host + "/live?visitor=" + encodeURIComponent(visitor),
    );
    ws.onopen = () => {
      delay = 1000;
      if (lookup) send(["roomLength", lookup.code]);
    };
    ws.onmessage = ({ data }) => {
      const [event, payload] = JSON.parse(data);
      if (event === "roomLength") {
        if (lookup?.code === payload[0]) {
          lookup.callback(payload[1]);
          lookup = null;
        }
      } else handlers.get(event)?.(payload);
    };
    ws.onerror = () => handlers.get("connect_error")?.();
    ws.onclose = () => {
      if (delay === 1000) handlers.get("disconnect")?.();
      setTimeout(connect, delay);
      delay = Math.min(delay * 2, 15000);
    };
  }
  return {
    connect,
    get connected() {
      return ws?.readyState === WebSocket.OPEN;
    },
    on: (event, fn) => handlers.set(event, fn),
    emit(event, ...args) {
      if (event === "roomLength") {
        lookup = { code: args[0], callback: args[1] };
        if (this.connected) send([event, args[0]]);
      } else if (this.connected) send([event, ...args]);
    },
  };
}
