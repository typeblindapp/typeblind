import { injectable } from "@fastr/invert";
import { createSchema } from "@typeblind/database";
import { Command } from "commander";
import { Model } from "objection";

/**
 * Creates the tables the server expects to find.
 *
 * The server does not do this at startup — it connects and assumes the schema
 * is already there, so a fresh deployment answers requests and then fails on
 * the first query. This command is the missing step.
 *
 * `createSchema` skips tables that already exist, so running it twice is safe
 * and running it after an upgrade adds whatever is new without touching data.
 */
@injectable()
export class InitCommand {
  command() {
    return new Command("init")
      .description("Create any missing database tables.")
      .action(this.action.bind(this));
  }

  async action() {
    // The connection comes from objection rather than the DI container: the
    // container binds knex under its module object, which cannot be expressed
    // as a constructor parameter type. `makeKnex` hands the same instance to
    // `Model.knex`, so this is the connection the models themselves use.
    const knex = Model.knex();
    // `client` holds the dialect module, not its name — printing it dumps the
    // module's source. Both connectors record the readable name in `__client`.
    const { __client: dialect, connection } = knex.client.config as {
      __client?: string;
      connection?: { database?: string; host?: string };
    };
    const { database, host } = connection ?? {};
    console.log(
      `Creating schema in ${dialect ?? "unknown"} database ` +
        `[${database ?? "?"}]${host ? ` on [${host}]` : ""}.`,
    );
    await createSchema(knex);
    const tables = ["user", "user_external_id", "order", "user_login_request"];
    for (const table of tables) {
      const exists = await knex.schema.hasTable(table);
      console.log(`  ${exists ? "ok" : "MISSING"}  ${table}`);
    }
    console.log("Done.");
  }
}
