import { EffortLegend, useEffort } from "@typeblind/lesson-ui";
import { Box } from "@typeblind/widget";

export function ProfilePreview() {
  const effort = useEffort();
  return (
    <Box alignItems="center" justifyContent="center">
      <div>
        <EffortLegend effort={effort} />
      </div>
    </Box>
  );
}
