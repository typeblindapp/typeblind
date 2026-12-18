import { Tasks } from "@typeblind/lang";
import { PLAYER_KICKED } from "@typeblind/multiplayer-shared";
import { useEffect, useState } from "react";

export function useWebSocket() {
  const [state, setState] = useState({
    webSocket: null,
    readyState: WebSocket.CONNECTING,
    kicked: false,
  } as {
    webSocket: WebSocket | null;
    readyState: number;
    kicked: boolean;
  });

  useEffect(() => {
    const tasks = new Tasks();
    let webSocket: WebSocket | null = null;

    const connect = () => {
      const makeWebSocket = (webSocket = useWebSocket.makeWebSocket());

      makeWebSocket.addEventListener("open", () => {
        console.log("WebSocket connected");
        setState({
          webSocket: (webSocket = makeWebSocket),
          readyState: WebSocket.OPEN,
          kicked: false,
        });
      });

      makeWebSocket.addEventListener("close", (ev) => {
        console.log(`WebSocket closed; code=${ev.code}, reason='${ev.reason}'`);
        setState({
          webSocket: (webSocket = null),
          readyState: WebSocket.CLOSED,
          kicked: ev.code === PLAYER_KICKED,
        });
        switch (ev.code) {
          case 1006: // CLOSE_ABNORMAL
          case 1012: // Service Restart
          case 1013: // Try Again Later
            tasks.delayed(3000, () => {
              connect();
            });
            break;
        }
      });

      makeWebSocket.addEventListener("error", () => {
        console.error("WebSocket error");
        makeWebSocket.close();
      });
    };

    connect();

    return () => {
      if (webSocket != null) {
        webSocket.close();
        webSocket = null;
      }
      tasks.cancelAll();
    };
  }, []);

  return state;
}

useWebSocket.makeWebSocket = () => {
  return new WebSocket(webSocketUrl());
};

function webSocketUrl() {
  const { protocol, hostname, host } = window.location;
  let scheme = "";
  switch (protocol) {
    case "https:":
      scheme = "wss:";
      break;
    case "http:":
      scheme = "ws:";
      break;
    default:
      throw new Error();
  }
  // In production, nginx proxies "/_/game/server" to the game server's own
  // port (see root/etc/nginx/sites-available/*.conf), so the same public
  // host works for both. Locally there is no such proxy — the game server
  // runs standalone on SERVER_PORT_WS (default 3001, see main.ts) — so
  // connect to it directly instead of the page's own origin port.
  const target =
    process.env.NODE_ENV === "development" ? `${hostname}:3001` : host;
  return `${scheme}//${target}/_/game/server`;
}
