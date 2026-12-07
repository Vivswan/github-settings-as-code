import { labelsSection } from "../../../src/sections/labels/index.js";
import type { Row } from "../snapshot-roundtrip.js";

export const row: Row = {
  section: labelsSection,
  live: {
    labels: [
      { name: "bug", color: "d73a4a", description: "Something is broken" },
      { name: "docs", color: "0075CA" },
      { name: "legacy", color: "cccccc", archived_at: "2026-01-01T00:00:00Z" },
    ],
  },
  expected: {
    value: {
      _undeclared: "delete",
      entries: [
        { name: "bug", color: "d73a4a", description: "Something is broken" },
        // The mock completes the seed with GitHub's null description, which the file spells "".
        { name: "docs", color: "0075ca", description: "" },
        // archived reads off archived_at; an active label (the two above) carries no archived key.
        { name: "legacy", color: "cccccc", description: "", archived: true },
      ],
    },
    notes: [],
  },
};
