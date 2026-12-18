import { injectable } from "@fastr/invert";
import { Environment, LogLevel, Paddle } from "@paddle/paddle-node-sdk";
import { Env } from "@typeblind/config";

@injectable({ singleton: true })
export class PaddleConfig {
  readonly apiKey = Env.getString("PADDLE_API_KEY");
  readonly secretKey = Env.getString("PADDLE_SECRET_KEY");

  /**
   * Which Paddle to talk to, taken from the API key itself.
   *
   * Paddle marks sandbox keys with `sdbx` (`pdl_sdbx_apikey_…`) and live ones
   * with `live`. Deriving it means the server cannot end up pointed at
   * production while the browser is checking out against the sandbox — a
   * mismatch that would silently accept real cards, or reject test ones.
   */
  get environment(): Environment {
    return this.apiKey.includes("sdbx")
      ? Environment.sandbox
      : Environment.production;
  }

  makePaddle() {
    return new Paddle(this.apiKey, {
      environment: this.environment,
      logLevel: LogLevel.verbose,
    });
  }
}
