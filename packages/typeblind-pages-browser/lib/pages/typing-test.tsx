import { KeyboardProvider } from "@typeblind/keyboard";
import { TypingTestPage } from "@typeblind/page-typing-test";
import { ResultLoader } from "@typeblind/result-loader";

export default function Page() {
  return (
    <ResultLoader>
      <KeyboardProvider>
        <TypingTestPage />
      </KeyboardProvider>
    </ResultLoader>
  );
}
