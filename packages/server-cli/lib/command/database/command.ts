import { injectable } from "@fastr/invert";
import { Command } from "commander";
import { InitCommand } from "./init.ts";

@injectable()
export class DatabaseCommand {
  constructor(readonly init: InitCommand) {}

  command() {
    return new Command("database")
      .description("Manage the database schema.")
      .addCommand(this.init.command());
  }
}
