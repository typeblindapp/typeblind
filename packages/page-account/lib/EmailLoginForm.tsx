import { mdiRepeat, mdiSend } from "@mdi/js";
import {
  Button,
  Field,
  FieldList,
  Icon,
  Para,
  TextField,
} from "@typeblind/widget";
import { useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { type SignInActions } from "./actions.ts";

export function EmailLoginForm({ actions }: { actions: SignInActions }) {
  const { formatMessage } = useIntl();
  const [email, setEmail] = useState("");
  const [{ state, message }, setState] = useState<{
    state: "normal" | "sending" | "success" | "error";
    message: string | null;
  }>({ state: "normal", message: null });

  const handleChangeEmail = (value: string) => {
    setEmail(value);
  };

  const handleClickLogin = () => {
    if (email !== "") {
      setState({ state: "sending", message: null });
      actions
        .registerEmail(email.trim())
        .then(() => {
          setState({ state: "success", message: null });
        })
        .catch((error) => {
          setState({ state: "error", message: error.message });
        });
    }
  };

  const handleClickRetry = () => {
    setState({ state: "normal", message: null });
  };

  switch (state) {
    case "sending":
      return (
        <>
          <Para>
            <FormattedMessage
              id="account.emailState.sendingText"
              defaultMessage="Sending your sign-in link to <strong>{email}</strong>. One moment."
              values={{ email }}
            />
          </Para>
        </>
      );

    case "success":
      return (
        <>
          <Para>
            <FormattedMessage
              id="account.emailState.sentText"
              defaultMessage="Your sign-in link is on its way to <strong>{email}</strong>. Check the inbox, and the spam folder if it is not there within a couple of minutes."
              values={{ email }}
            />
          </Para>

          <Para>
            <Button
              size={16}
              icon={<Icon shape={mdiRepeat} />}
              label={formatMessage({
                id: "t_Resend",
                defaultMessage: "Resend",
              })}
              onClick={handleClickRetry}
            />
          </Para>
        </>
      );

    case "error":
      return (
        <>
          <Para>
            <FormattedMessage
              id="account.emailState.errorText"
              defaultMessage="The message to <strong>{email}</strong> was not sent: {message}"
              values={{ email, message }}
            />
          </Para>

          <Para>
            <Button
              size={16}
              icon={<Icon shape={mdiRepeat} />}
              label={formatMessage({
                id: "t_Retry",
                defaultMessage: "Retry",
              })}
              onClick={handleClickRetry}
            />
          </Para>
        </>
      );

    default:
      return (
        <>
          <FieldList>
            <Field>
              <TextField
                size={24}
                type="email"
                placeholder={formatMessage({
                  id: "t_Your_email_address",
                  defaultMessage: "Your email address",
                })}
                value={email}
                onChange={handleChangeEmail}
              />
            </Field>
            <Field>
              <Button
                size={16}
                icon={<Icon shape={mdiSend} />}
                label={formatMessage({
                  id: "t_Send_a_signin_link",
                  defaultMessage: "Email me a link",
                })}
                onClick={handleClickLogin}
              />
            </Field>
          </FieldList>

          <Para>
            <FormattedMessage
              id="account.emailForm.description"
              defaultMessage="No password needed. Type your email address and we will send you a link. Open it to create your account, or to get back into the one tied to that address. The link works for a few hours. Next time, ask for a new link with the same address."
            />
          </Para>
        </>
      );
  }
}
