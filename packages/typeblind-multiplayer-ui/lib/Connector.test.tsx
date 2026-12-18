import { test } from "node:test";
import { act, render } from "@testing-library/react";
import { FakeIntlProvider } from "@typeblind/intl";
import { PLAYER_KICKED } from "@typeblind/multiplayer-shared";
import { FakeSettingsContext } from "@typeblind/settings";
import { includes } from "rich-assert";
import { Connector } from "./Connector.tsx";
import { FakeWebSocket } from "./websocket.fake.ts";
import { useWebSocket } from "./websocket-hooks.ts";

test("handle websocket ready state changes", () => {
  const webSocket = new FakeWebSocket("wss://www.typeblind.com/game");

  useWebSocket.makeWebSocket = () => webSocket;

  const r = render(
    <FakeIntlProvider>
      <FakeSettingsContext>
        <Connector />
      </FakeSettingsContext>
    </FakeIntlProvider>,
  );

  includes(r.getByRole("heading").textContent!, "Joining a Race");

  act(() => {
    webSocket.serverConnect();
  });
  act(() => {
    webSocket.serverClose(PLAYER_KICKED);
  });

  includes(r.getByRole("heading").textContent!, "You Left the Race");

  r.unmount();
});
