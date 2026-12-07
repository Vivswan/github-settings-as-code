/**
 * The labels e2e mock fragment, derived from the section's declaration by
 * test/e2e/mock/list-fragment.ts; only the server-owned facts live here.
 */

import { labelsSection } from "../../../src/sections/labels/index.js";
import { type ListMockSpec, mockFragmentFor } from "../../e2e/mock/list-fragment.js";
import type { SectionRestHandlers } from "../../e2e/mock/support.js";

/** The one archiving instant every archived label the mock serves carries, so a run reads the same. */
const ARCHIVED_AT = "2026-01-01T00:00:00Z";

/** The one archiver, a hand-written simple-user. */
const ARCHIVER = {
  login: "e2e-archiver",
  id: 1,
  node_id: "MDQ6VXNlcjE=",
  type: "User",
  site_admin: false,
};

/** The server-owned facts of a label; `effects` stores a body's `archived` as the instant and archiver, never the key. */
export const LABELS_MOCK: ListMockSpec = {
  collection: (state) => state.labels,
  defaults: { color: "ededed", description: null, archived_at: null, archived_by: null },
  owned: (id, slug, label) => ({
    id,
    node_id: `MDU6TGFiZWw${id}`,
    url: `https://api.github.com/repos/${slug}/labels/${String(label.name)}`,
    default: false,
  }),
  unique: "identity",
  effects: (item, body) => {
    if (typeof body.archived === "boolean") {
      item.archived_at = body.archived ? ARCHIVED_AT : null;
      item.archived_by = body.archived ? ARCHIVER : null;
    }
    delete item.archived;
  },
};

/** The fragment's handlers, derived from the declaration over those facts. */
export const labelsMockHandlers: SectionRestHandlers<"labels"> = mockFragmentFor(
  labelsSection,
  LABELS_MOCK,
);
