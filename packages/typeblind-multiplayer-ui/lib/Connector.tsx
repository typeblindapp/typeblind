import { ClientCodec } from "@typeblind/multiplayer-shared";
import { Article, Para } from "@typeblind/widget";
import { useMemo } from "react";
import { FormattedMessage } from "react-intl";
import { Game } from "./Game.tsx";
import { WebSocketTransport } from "./transport.websocket.ts";
import { useWebSocket } from "./websocket-hooks.ts";

export function Connector() {
  const { transport, readyState, kicked } = useTransport();
  switch (readyState) {
    case WebSocket.CONNECTING:
      return <Connecting />;
    case WebSocket.OPEN:
      return (
        <>
          <Banner />
          <Game transport={transport!} />
        </>
      );
    default:
      if (kicked) {
        return <Kicked />;
      } else {
        return <Offline />;
      }
  }
}

function useTransport() {
  const { webSocket, readyState, kicked } = useWebSocket();
  const transport = useMemo(() => {
    return webSocket != null
      ? new WebSocketTransport(webSocket, new ClientCodec())
      : null;
  }, [webSocket]);
  return { transport, readyState, kicked };
}

function Banner() {
  return (
    <Para align="center">
      <FormattedMessage
        id="multiplayer.intro.description"
        defaultMessage="Race other people by typing the same quote. Your car moves forward as you type, and the first to reach the end of the text wins."
      />
    </Para>
  );
}

function Connecting() {
  return (
    <Article>
      <FormattedMessage
        id="multiplayer.state.connecting"
        defaultMessage="<h1>Joining a Race</h1><p>Reaching the race server.</p>"
      />
    </Article>
  );
}

function Offline() {
  return (
    <Article>
      <FormattedMessage
        id="multiplayer.state.offline"
        defaultMessage="<h1>Races Are Unavailable</h1><p>The race server is not responding.</p><p>Please try again in a few minutes. Lessons and the typing test are not affected.</p>"
      />
    </Article>
  );
}

function Kicked() {
  return (
    <Article>
      <FormattedMessage
        id="multiplayer.state.kicked"
        defaultMessage="<h1>You Left the Race</h1><p>You were removed after a long spell without typing.</p>"
      />
    </Article>
  );
}
