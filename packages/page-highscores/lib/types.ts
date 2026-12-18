import { type Layout } from "@typeblind/keyboard";
import { type AnyUser } from "@typeblind/pages-shared";

export type Entry = {
  readonly user: AnyUser;
  readonly layout: Layout;
  readonly speed: number;
  readonly score: number;
};

export type EntriesProps = {
  readonly entries: readonly Entry[];
};
