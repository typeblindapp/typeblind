import { mdiCreditCard, mdiDeleteForever, mdiExitToApp } from "@mdi/js";
import {
  type AnyUser,
  isPremiumUser,
  type UserDetails,
  UserName,
} from "@typeblind/pages-shared";
import { premiumEnabled } from "@typeblind/thirdparties";
import {
  Article,
  Button,
  CheckBox,
  FieldSet,
  Icon,
  Para,
} from "@typeblind/widget";
import { FormattedMessage, useIntl } from "react-intl";
import { AccountName } from "./AccountName.tsx";
import { AccountPricePreview } from "./AccountPricePreview.tsx";
import { type AccountActions } from "./actions.ts";

export function AccountSection({
  user,
  publicUser,
  actions,
}: {
  user: UserDetails;
  publicUser: AnyUser;
  actions: AccountActions;
}) {
  const { formatMessage } = useIntl();

  return (
    <Article>
      <AccountName user={user} />

      <FormattedMessage
        id="account.accountPage.description"
        defaultMessage="<p>You are signed in, so your results are saved to our server. Sign in on another computer or browser and your statistics will be there.</p>"
      />

      <FieldSet
        legend={formatMessage({
          id: "t_Account_details",
          defaultMessage: "Account details",
        })}
      >
        <Para>
          <UserName user={publicUser} />
        </Para>

        <Para>
          <FormattedMessage
            id="account.avatar.description"
            defaultMessage="This is how others see you: on your public profile, in the high scores and in races."
          />
        </Para>

        <Para>
          <CheckBox
            label={formatMessage({
              id: "t_Anonymize_me",
              defaultMessage: "Anonymize me",
            })}
            checked={user.anonymized}
            onChange={() => {
              actions.patchAccount({ anonymized: !user.anonymized });
            }}
          />
        </Para>

        <Para>
          <FormattedMessage
            id="account.anonymize.description"
            defaultMessage="With this on, other people see a generated name and picture instead of yours. You can turn it on or off whenever you like."
          />
        </Para>

        <Para>
          <Button
            onClick={() => {
              actions.logout();
            }}
            icon={<Icon shape={mdiExitToApp} />}
            label={formatMessage({
              id: "t_Sing_out",
              defaultMessage: "Sign out",
            })}
          />
        </Para>
      </FieldSet>

      {/* The offer is hidden until there is a payment provider behind it — see
          `premiumEnabled`. Someone who already bought premium still gets the
          acknowledgement, so turning the offer off later never makes an
          existing purchase look as though it had been forgotten. */}
      {(premiumEnabled || isPremiumUser(publicUser)) && (
        <FieldSet
          legend={formatMessage({
            id: "t_Premium_account",
            defaultMessage: "Premium account",
          })}
        >
          {isPremiumUser(publicUser) ? (
            <FormattedMessage
              id="account.premiumAccount.description"
              defaultMessage="<p>Thanks for buying premium. Your account is now ad-free.</p>"
            />
          ) : (
            <>
              <FormattedMessage
                id="account.freeAccount.description"
                defaultMessage="<p>A <strong>premium account</strong> removes ads from TypeBlind. What you get:</p><ul><li><strong>An ad-free site.</strong> Nothing competes for your attention while you practise.</li><li><strong>No advertising trackers.</strong> The scripts that come with ads are not loaded.</li><li><strong>Lighter pages.</strong> With no ad code to fetch, pages open sooner.</li></ul><p>You pay once and keep it. There is no subscription and nothing renews.</p>"
              />

              <AccountPricePreview />

              <Para>
                <Button
                  onClick={() => {
                    actions.checkout();
                  }}
                  icon={<Icon shape={mdiCreditCard} />}
                  label={formatMessage({
                    id: "t_Buy_a_premium_",
                    defaultMessage: "Get premium access",
                  })}
                />
              </Para>
            </>
          )}
        </FieldSet>
      )}

      <FieldSet
        legend={formatMessage({
          id: "t_Delete_account",
          defaultMessage: "Delete account",
        })}
      >
        <Para>
          <Button
            danger={true}
            onClick={() => {
              actions.deleteAccount();
            }}
            icon={<Icon shape={mdiDeleteForever} />}
            label={formatMessage({
              id: "t_Delete_account",
              defaultMessage: "Delete account",
            })}
          />
        </Para>

        <Para>
          <FormattedMessage
            id="account.deleteAccount.description"
            defaultMessage="Deleting the account removes your name, email address and other personal details from our database, and it cannot be reversed. If you only want a fresh start for your statistics, use the reset option on the profile page instead."
          />
        </Para>
      </FieldSet>
    </Article>
  );
}
