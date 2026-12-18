import { CookieDeclaration } from "@typeblind/thirdparties";
import { Article } from "@typeblind/widget";
import aboutHtml from "./about.html.ts";
import contactHtml from "./contact.html.ts";
import privacyPolicyHtml from "./privacy-policy.html.ts";
import termsOfServiceHtml from "./terms-of-service.html.ts";

export function PrivacyPolicyPage() {
  return (
    <Article>
      <div
        dangerouslySetInnerHTML={{
          __html: privacyPolicyHtml,
        }}
      />
      <h2>Cookie Declaration</h2>
      <CookieDeclaration />
    </Article>
  );
}

export function TermsOfServicePage() {
  return (
    <Article>
      <div
        dangerouslySetInnerHTML={{
          __html: termsOfServiceHtml,
        }}
      />
    </Article>
  );
}

export function AboutPage() {
  return (
    <Article>
      <div
        dangerouslySetInnerHTML={{
          __html: aboutHtml,
        }}
      />
    </Article>
  );
}

export function ContactPage() {
  return (
    <Article>
      <div
        dangerouslySetInnerHTML={{
          __html: contactHtml,
        }}
      />
    </Article>
  );
}
