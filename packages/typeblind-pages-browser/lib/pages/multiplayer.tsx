import { MultiplayerPage } from "@typeblind/page-multiplayer";
import { ResultLoader } from "@typeblind/result-loader";

export default function Page() {
  return (
    <ResultLoader>
      <MultiplayerPage />
    </ResultLoader>
  );
}
