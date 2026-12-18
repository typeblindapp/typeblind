// Standalone message compiler — regenerates packages/typeblind-intl/lib/messages/*.json
// from translations/*.json, bypassing @formatjs/cli-lib (its compile() calls a
// glob API incompatible with the installed glob version → "globSync is not a
// function"). Produces the same hashed-id → ICU-AST catalog the runtime loads.
import { parse } from "@formatjs/icu-messageformat-parser";
import { readJsonSync, writeJsonSync } from "./lib/fs-json.js";
import { messageIdHash } from "./lib/intl.js";
import { messagesPath, translationsPath } from "./lib/intl-io.js";
import { allLocales, defaultLocale } from "./locale.js";

const en = readJsonSync(translationsPath(defaultLocale));

let total = 0;
for (const locale of allLocales) {
  const tr = readJsonSync(translationsPath(locale));
  const messages = {};
  for (const [id, enMsg] of Object.entries(en)) {
    const raw = tr[id] && tr[id] !== id ? tr[id] : enMsg;
    if (raw == null || raw === "") {
      continue;
    }
    const message = String(raw);
    try {
      messages[messageIdHash(id)] = parse(message);
    } catch {
      messages[messageIdHash(id)] = [{ type: 0, value: message }];
    }
  }
  writeJsonSync(messagesPath(locale), messages, null);
  total++;
}
console.log(`Compiled messages for ${total} locales.`);
