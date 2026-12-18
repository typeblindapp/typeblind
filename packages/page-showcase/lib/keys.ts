// Finger → theme zone-color variable, matching the design system's finger map.
// The theme exposes six zone colors; the eight design fingers collapse onto
// them (left/right pinky, ring and middle share a hue family).
const zoneVar: Record<string, string> = {};
const assign = (keys: string, cssVar: string) => {
  for (const k of keys) zoneVar[k] = cssVar;
};
assign("`1qaz0p;/-=[]", "--pinky-zone-color");
assign("2wsx9ol.", "--ring-zone-color");
assign("3edc8ik,", "--middle-zone-color");
assign("45rfvtgb", "--left-index-zone-color");
assign("67yhnujm", "--right-index-zone-color");

export function fingerColor(label: string): string {
  return zoneVar[label.toLowerCase()] ?? "--thumb-zone-color";
}

export type KeyDef = { readonly label: string; readonly width?: number };

export const keyboardRows: readonly (readonly KeyDef[])[] = [
  [
    ..."`1234567890-=".split("").map((label) => ({ label })),
    { label: "⌫", width: 60 },
  ],
  [
    { label: "⇥", width: 58 },
    ..."qwertyuiop[]".split("").map((label) => ({ label })),
    { label: "\\", width: 50 },
  ],
  [
    { label: "⇪", width: 66 },
    ..."asdfghjkl;'".split("").map((label) => ({ label })),
    { label: "⏎", width: 74 },
  ],
  [
    { label: "⇧", width: 92 },
    ..."zxcvbnm,./".split("").map((label) => ({ label })),
    { label: "⇧", width: 92 },
  ],
];

// Finger legend swatches shown under the keyboard.
export const legend: readonly { name: string; cssVar: string }[] = [
  { name: "index", cssVar: "--left-index-zone-color" },
  { name: "middle", cssVar: "--middle-zone-color" },
  { name: "ring", cssVar: "--ring-zone-color" },
  { name: "pinky", cssVar: "--pinky-zone-color" },
];
