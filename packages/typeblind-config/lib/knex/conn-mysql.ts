import { type Knex } from "knex";
import mysql from "knex/lib/dialects/mysql/index.js";
import { createConnection } from "mysql";
import { knexSnakeCaseMappers } from "objection";

export function connectMySql(config: Knex.MySqlConnectionConfig): Knex.Config {
  // We don't directly depend on the MySQL package,
  // so it won't be bundled by default. To ensure it is included,
  // we add an artificial direct dependency here.
  if (typeof createConnection !== "function") {
    throw new Error();
  }
  return {
    __client: "mysql",
    client: mysql,
    // `utf8mb4`, not `utf8`: in MySQL the latter is an alias for utf8mb3, which
    // stores at most three bytes per character and therefore cannot hold an
    // emoji. Display names arrive from Google profiles, where emoji are
    // commonplace — on utf8mb3 such a name fails to insert with "Incorrect
    // string value" and the person simply cannot sign in.
    connection: { ...config, timezone: "UTC", charset: "utf8mb4" },
    useNullAsDefault: true,
    debug: Boolean(process.env.KNEX_DEBUG),
    ...knexSnakeCaseMappers(),
  } as Knex.Config;
}
