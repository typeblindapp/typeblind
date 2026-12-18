import { Article, Header } from "@typeblind/widget";
import { FormattedMessage } from "react-intl";
import { AccountName } from "./AccountName.tsx";
import { AccountPricePreview } from "./AccountPricePreview.tsx";
import { type SignInActions } from "./actions.ts";
import { EmailLoginForm } from "./EmailLoginForm.tsx";
import { OAuthLoginForm } from "./OAuthLoginForm.tsx";

export function SignInSection({ actions }: { actions: SignInActions }) {
  return (
    <Article>
      <AccountName user={null} />

      <FormattedMessage
        id="account.signInPage.description"
        defaultMessage="<p>With an account, your typing results are kept on our server and follow you to any computer or browser. Without one, they stay in this browser only.</p><p>TypeBlind stores no passwords. You prove who you are with a link sent to your email or with an outside sign-in service.</p><p>Leaving is easy: you can delete the account yourself at any time.</p>"
      />

      <Header level={2}>
        <FormattedMessage
          id="t_Premium_account"
          defaultMessage="Premium account"
        />
      </Header>

      <FormattedMessage
        id="account.freeAccount.description"
        defaultMessage="<p>A <strong>premium account</strong> removes ads from TypeBlind. What you get:</p><ul><li><strong>An ad-free site.</strong> Nothing competes for your attention while you practise.</li><li><strong>No advertising trackers.</strong> The scripts that come with ads are not loaded.</li><li><strong>Lighter pages.</strong> With no ad code to fetch, pages open sooner.</li></ul><p>You pay once and keep it. There is no subscription and nothing renews.</p>"
      />

      <AccountPricePreview />

      <Header level={2}>
        <FormattedMessage
          id="t_Signin_with_social_"
          defaultMessage="Use an existing account"
        />
      </Header>

      <OAuthLoginForm />

      <Header level={2}>
        <FormattedMessage
          id="t_Signin_with_email"
          defaultMessage="Use your email address"
        />
      </Header>

      <EmailLoginForm actions={actions} />
    </Article>
  );
}
