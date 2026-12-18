import { controller, http } from "@fastr/controller";
import { Context } from "@fastr/core";
import { injectable } from "@fastr/invert";
import { type RouterState } from "@fastr/middleware-router";
import { websocket } from "@fastr/middleware-websocket";
import { WebSocketServer } from "ws";
import { type AuthState } from "../auth/index.ts";
import { SessionFactory } from "./session.ts";

@injectable()
@controller()
export class Controller {
  constructor(
    readonly server: WebSocketServer,
    readonly sessions: SessionFactory,
  ) {}

  @http.GET("/_/game/server")
  async connect(ctx: Context<RouterState & AuthState>) {
    const { sessionId, publicUser } = ctx.state;
    websocket(this.server, {
      callback: (webSocket) => {
        this.sessions.connect(webSocket, { id: sessionId, user: publicUser });
      },
    })(ctx, () => Promise.reject());
  }

  /**
   * Diagnostics: who is in which room right now, plus lifetime counters.
   *
   * Nothing in the client asks for this — it is an operator's view, and it
   * reports on people other than the caller, so it is not open to anonymous
   * callers. The game application listens on the websocket port, which the
   * published deployment does not expose beyond the `/_/game/server` upgrade;
   * this check is what keeps the endpoint closed if that ever changes.
   */
  @http.GET("/_/game/stats")
  async stats(ctx: Context<RouterState & AuthState>) {
    ctx.state.requireUser();
    ctx.response.body = this.sessions.collectStats();
  }
}
