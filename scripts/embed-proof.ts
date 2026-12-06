import { readFileSync, writeFileSync } from "node:fs";

const names = ["x", "bluesky"] as const;
const lines = names.map(
  (name) =>
    `  ${name}: "${readFileSync(`docs/proof/${name}.webp`).toString("base64")}",`,
);
writeFileSync(
  "src/proof.ts",
  `export const proof: Record<string, string> = {\n${lines.join("\n")}\n};\n\nexport const og = "${readFileSync("docs/brand/og.jpg").toString("base64")}";\n`,
);
