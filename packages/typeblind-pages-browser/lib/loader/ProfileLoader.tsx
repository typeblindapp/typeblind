import { LoadingProgress, type NamedUser } from "@typeblind/pages-shared";
import { expectType, request } from "@typeblind/request";
import { type ReactNode, useEffect, useState } from "react";
import { FormattedMessage } from "react-intl";

export function ProfileLoader({
  userId,
  children,
  fallback = <LoadingProgress />,
}: {
  readonly userId: string;
  readonly children: (user: NamedUser) => ReactNode;
  readonly fallback?: ReactNode;
}) {
  const result = useProfileLoader(userId);
  if (result === "failed") {
    return (
      <p>
        <FormattedMessage
          id="profile.loadFailed"
          defaultMessage="This profile could not be loaded. It may have been deleted, or the address may be wrong."
        />
      </p>
    );
  }
  if (result == null) {
    return fallback;
  }
  return children(result);
}

/**
 * The profile, `null` while loading, or `"failed"`.
 *
 * A failure used to go to `catchError`, which replaces the whole page with the
 * error screen and its stack trace. Crawlers never get the profile data
 * (robots.txt closes /_/), so that is what they rendered for every public
 * profile, and Google then requested the script positions in the stack trace
 * (`/assets/<hash>.js:2:160309`) and filed them under "Not found (404)".
 */
export function useProfileLoader(userId: string): NamedUser | "failed" | null {
  const [profile, setProfile] = useState<NamedUser | "failed" | null>(null);

  useEffect(() => {
    let didCancel = false;

    setProfile(null);
    loadProfile(userId)
      .then((user) => {
        if (!didCancel) {
          setProfile(user);
        }
      })
      .catch((error) => {
        console.warn(error);
        if (!didCancel) {
          setProfile("failed");
        }
      });

    return () => {
      didCancel = true;
    };
  }, [userId]);

  return profile;
}

async function loadProfile(userId: string): Promise<NamedUser> {
  const response = await request
    .use(expectType("application/json"))
    .GET(`/_/profile/${encodeURIComponent(userId)}`)
    .send();
  return await response.json<NamedUser>();
}
