import { PracticePage } from "@typeblind/page-practice";
import { ResultLoader } from "@typeblind/result-loader";

export default function Page() {
  return (
    <ResultLoader>
      <PracticePage />
    </ResultLoader>
  );
}
