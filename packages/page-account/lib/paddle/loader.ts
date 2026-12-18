import { getPaddleInstance, type Paddle } from "@paddle/paddle-js";
import { paddleToken } from "@typeblind/thirdparties";

/**
 * Which Paddle to talk to, taken from the token itself.
 *
 * Paddle issues sandbox client tokens with a `test_` prefix and live ones
 * without it, and rejects a token used against the other environment. Reading
 * the prefix rather than asking for a second setting means the two can never
 * disagree — a mismatch would fail at checkout, which is the worst place to
 * find out.
 */
function paddleEnvironment(): "sandbox" | "production" {
  return paddleToken.startsWith("test_") ? "sandbox" : "production";
}

let promise: Promise<Paddle> | null = null;

export function loadPaddle() {
  if (promise == null) {
    promise = new Promise<Paddle>((resolve, reject) => {
      const script = document.createElement("script");
      script.onload = () => {
        const paddle = getPaddleInstance("v1");
        if (paddle != null && typeof paddle === "object") {
          paddle.Environment.set(paddleEnvironment());
          paddle.Initialize({
            token: paddleToken,
          });
          resolve(paddle);
        } else {
          reject(new Error("Cannot initialize Paddle"));
        }
      };
      script.onerror = () => {
        reject(new Error("Cannot load Paddle"));
      };
      script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      document.head.appendChild(script);
    });
  }
  return promise;
}
