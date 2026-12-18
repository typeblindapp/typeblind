import { type User } from "@typeblind/database";
import { type AnyUser } from "@typeblind/pages-shared";

export type AuthState = {
  readonly sessionId: string;
  readonly user: User | null;
  readonly publicUser: AnyUser;
  readonly requireUser: () => User;
};
