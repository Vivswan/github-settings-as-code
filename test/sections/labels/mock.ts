/**
 * The labels e2e mock fragment, derived from the section's declaration by
 * test/e2e/mock/list-fragment.ts; only the server-owned facts live here.
 */

import { labelsSection } from "../../../src/sections/labels/index.js";
import { type ListMockSpec, mockFragmentFor } from "../../e2e/mock/list-fragment.js";
import type { SectionRestHandlers } from "../../e2e/mock/support.js";

/** One archiving instant and one archiver for every archived label the mock serves, so a run reads the same. */
const ARCHIVED_AT = "2026-01-01T00:00:00Z";
const ARCHIVER = {
  login: "e2e-archiver",
  id: 1,
  node_id: "MDQ6VXNlcjE=",
  type: "User",
  site_admin: false,
};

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
  // GitHub stores `archived` as the archiving instant and archiver; the key itself is never served.
  effects: (item, body) => {
    if (typeof body.archived === "boolean") {
      item.archived_at = body.archived ? ARCHIVED_AT : null;
      item.archived_by = body.archived ? ARCHIVER : null;
    }
    delete item.archived;
  },
};

export const labelsMockHandlers: SectionRestHandlers<"labels"> = mockFragmentFor(
  labelsSection,
  LABELS_MOCK,
);
