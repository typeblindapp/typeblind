import { randomInt } from "node:crypto";

const alphabet =
  "0123456789" + //
  "abcdefghijklmnopqrstuvwxyz" + //
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export class Random {
  /**
   * Generates a random string of the given length over `[0-9a-zA-Z]`.
   *
   * The source is the cryptographic RNG, not `Math.random`. These strings are
   * used for the e-mail login tokens, which are bearer credentials — whoever
   * holds the token becomes the account owner. `Math.random` is a plain
   * xorshift128+ generator whose internal state can be recovered from a
   * handful of consecutive outputs, which would let an attacker who requests a
   * few tokens of their own predict the ones issued to everybody else.
   *
   * `randomInt` draws uniformly by rejection sampling, so no character is
   * favoured by the modulo of the alphabet size.
   */
  static string(length: number): string {
    let result = "";
    for (let i = 0; i < length; i++) {
      result += alphabet.charAt(randomInt(alphabet.length));
    }
    return result;
  }
}
