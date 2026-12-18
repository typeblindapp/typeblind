import { catchError } from "@typeblind/debug";
import {
  type AnyUser,
  type UserDetails,
  useSetPageIdentity,
} from "@typeblind/pages-shared";
import { useIntl } from "react-intl";
import { checkoutProduct } from "./checkout.ts";
import { AccountService, type PatchAccountRequest } from "./service.ts";

export type AccountActions = {
  readonly patchAccount: (request: PatchAccountRequest) => void;
  readonly deleteAccount: () => void;
  readonly logout: () => void;
  readonly checkout: () => void;
};

export type SignInActions = {
  readonly registerEmail: (email: string) => Promise<unknown>;
};

export function useAccountActions({
  user,
  publicUser,
}: {
  user: UserDetails;
  publicUser: AnyUser;
}) {
  const { formatMessage } = useIntl();
  // Published app-wide rather than kept here: this page used to hold the
  // patched user in its own state, so the checkbox flipped while the header,
  // the profile and the race carried on showing the previous name — the
  // setting looked like it had not taken.
  const setIdentity = useSetPageIdentity();

  const patchAccount = (request: PatchAccountRequest) => {
    AccountService.patchAccount(request)
      .then(({ user, publicUser }) => {
        setIdentity({ user, publicUser });
      })
      .catch(catchError);
  };

  const deleteAccount = () => {
    const message = formatMessage({
      id: "account.deleteAccount.message",
      defaultMessage:
        "Delete your account for good? This cannot be reversed, though you are free to register again later.",
    });
    if (window.confirm(message)) {
      AccountService.deleteAccount()
        .then(() => {
          reload("/");
        })
        .catch(catchError);
    }
  };

  const logout = () => {
    reload("/auth/logout");
  };

  const checkout = () => {
    checkoutProduct(user).catch(catchError);
  };

  return {
    user,
    publicUser,
    actions: {
      patchAccount,
      deleteAccount,
      logout,
      checkout,
    } as AccountActions,
  };
}

export function useSignInActions() {
  const registerEmail = (email: string) => {
    return AccountService.registerEmail(email);
  };
  return {
    actions: {
      registerEmail,
    } as SignInActions,
  };
}

function reload(path: string) {
  window.location.href = path;
}
