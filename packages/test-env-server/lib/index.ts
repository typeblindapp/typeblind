import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

function getDataDir() {
  return resolve(tmpdir(), `typeblind-tests-${randomBytes(6).toString("hex")}`);
}

function getPublicDir() {
  return resolve(import.meta.dirname, "..", "..", "..", "root", "public");
}

process.env.DATA_DIR ??= getDataDir();
process.env.PUBLIC_DIR ??= getPublicDir();

process.env.DATABASE_CLIENT ??= "mysql";
process.env.DATABASE_HOST ??= "127.0.0.1";
process.env.DATABASE_PORT ??= "3306";
process.env.DATABASE_DATABASE ??= "typeblind_tests";
process.env.DATABASE_USERNAME ??= "typeblind";
process.env.DATABASE_PASSWORD ??= "";
process.env.DATABASE_FILENAME ??= ":memory:";

// The suite drives the API hard from one address, which is exactly what the
// ceiling is there to stop. Counters are process wide, so leaving it on would
// make unrelated tests start failing as the suite grows. The limiter itself is
// covered by its own tests.
process.env.API_RATE_LIMIT ??= "0";

process.env.COOKIE_DOMAIN = "";
process.env.COOKIE_PATH = "/";
process.env.COOKIE_SECURE = "false";

process.env.AUTH_GOOGLE_CLIENT_ID = "id";
process.env.AUTH_GOOGLE_CLIENT_SECRET = "secret";

process.env.AUTH_FACEBOOK_CLIENT_ID = "id";
process.env.AUTH_FACEBOOK_CLIENT_SECRET = "secret";

process.env.PADDLE_API_KEY = "apiKey";
process.env.PADDLE_SECRET_KEY = "secretKey";
