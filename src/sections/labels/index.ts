/**
 * `labels:` section: labels on the shared list engine, matched by name without regard to case. Undeclared labels
 * are deleted by default (Probot parity), `new_name` renames in place, and both sides of the comparison carry the
 * color as GitHub stores it (lowercase, no "#"), so a declared "#D73A4A" does not drift. `archived` reads off
 * GitHub's archived_at; the POST cannot set it, so a new label declared archived is created, then archived.
 */

import { ok } from "neverthrow";
import { z } from "zod";
import type { EndpointDecl } from "../contract/endpoints.js";
import type { ListComparable, ListWrite } from "../shared/list/decl.js";
import { listSection } from "../shared/list/section.js";
import { LabelConfig } from "./schema.js";

/** The brand's phantom key: declared only, so nameKey() is the one way to mint a NameKey. */
declare const labelNameKey: unique symbol;

/** Case-insensitive matching is the section's whole contract; the brand marks a name as already folded. */
export type NameKey = string & { readonly [labelNameKey]: true };

export function nameKey(name: string): NameKey {
  return name.toLowerCase() as NameKey;
}

declare const labelHexColor: unique symbol;
/** GitHub stores a color lowercase without the "#"; one compared or written unfolded would drift forever, so both lens sides may only spell a folded one. */
type HexColor = string & { readonly [labelHexColor]: true };

function normalizeColor(color: string): HexColor {
  return color.replace(/^#/, "").toLowerCase() as HexColor;
}

type LabelWrite = ListWrite<"name"> & { readonly color?: HexColor };

type LabelComparable = ListComparable<"name"> & {
  readonly color: HexColor;
  readonly archived: boolean;
};

const LiveLabel = z.looseObject({
  name: z.string(),
  color: z.string(),
  description: z.string().nullable(),
  // Absent on a GitHub Enterprise Server without label archiving, where no label is archived.
  archived_at: z.string().nullable().optional(),
});

const ENDPOINTS = {
  list: {
    route: "GET /repos/{owner}/{repo}/labels",
    statuses: { 200: "the label list" },
    primaryRead: { notFound: "denied" },
  },
  create: {
    route: "POST /repos/{owner}/{repo}/labels",
    statuses: { 201: "label created" },
  },
  update: {
    route: "PATCH /repos/{owner}/{repo}/labels/{name}",
    statuses: { 200: "label updated" },
  },
  remove: {
    route: "DELETE /repos/{owner}/{repo}/labels/{name}",
    statuses: { 204: "label deleted" },
  },
} as const satisfies Record<string, EndpointDecl>;

export const labelsSection = listSection({
  key: "labels",
  permission: { repo: ["issues"] },
  undeclaredDefault: "delete",
  noun: "label",
  entry: LabelConfig,
  live: LiveLabel,
  endpoints: ENDPOINTS,
  identity: {
    field: "name",
    fold: nameKey,
    // A renaming entry also owns the label at its current name.
    aliases: (label) => (label.new_name === undefined ? [] : [label.name]),
    renameKey: "new_name",
  },
  address: (live) => ({ name: live.name }),
  lens: {
    toWrite: ({ name, new_name, color, description, archived, ...passthrough }): LabelWrite => ({
      name: new_name ?? name,
      ...(color === undefined ? {} : { color: normalizeColor(color) }),
      ...(description === undefined ? {} : { description }),
      ...(archived === undefined ? {} : { archived }),
      ...passthrough,
    }),
    // GitHub returns null for an empty description, which the file spells "".
    fromLive: (live) =>
      ok<LabelComparable>({
        ...live,
        color: normalizeColor(live.color),
        description: live.description ?? "",
        archived: (live.archived_at ?? null) !== null,
      }),
    matchBy: {},
  },
  replaces: false,
  reported: {
    id: true,
    node_id: true,
    url: true,
    default: true,
    archived_at: true,
    archived_by: true,
  },
  updateOnly: { archived: false },
  prose: { undeclaredAction: "DELETE it" },
});
