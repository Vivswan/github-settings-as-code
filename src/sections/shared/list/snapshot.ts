/**
 * The snapshot() that listSection() (./section.ts) gives a section from its declaration: the live list read back as
 * the entries a settings file would declare. It reads through ./reads.ts as plan() does, so both judge the same
 * live set; an item the file could not declare whole (a foreign one, one with a field hidden from the token) is
 * left out with a note.
 */

import { ok, Result, safeTry } from "neverthrow";
import { snapshotSecretReference } from "../../../engine/secrets.js";
import type { UndeclaredPolicyList } from "../../../types.js";
import type { SectionFailure } from "../../contract/errors.js";
import { liveByIdentity, liveIdentity } from "../../contract/live.js";
import type { SectionMeta } from "../../contract/module.js";
import type { PlanContext } from "../../contract/plan.js";
import {
  dotSegmentNote,
  knobbedSnapshot,
  leftOutOfSnapshot,
  projectOntoSchema,
  unreadableSecretNote,
} from "../snapshot-helpers.js";
import type { ErasedDecl, ListEndpoints, ListSectionKey } from "./decl.js";
import { readItem, readLive } from "./reads.js";
import {
  declaredSecrets,
  type Fields,
  leafOf,
  nameOf,
  pathOf,
  updateOnlyAtFresh,
  withoutPaths,
  withValueAt,
} from "./write.js";

/** The section's value: its entries under the policy knob, or nothing when every live item was set aside for its name, so the document never declares an empty list that deletes what it could not name. */
function declaredValue(
  section: SectionMeta<ListSectionKey>,
  entries: object[],
  anyDeclarable: boolean,
): UndeclaredPolicyList<object> | undefined {
  return anyDeclarable ? knobbedSnapshot(section, entries) : undefined;
}

/**
 * Items are normalized as GitHub stores them before the projection onto the entry slice, so the
 * read-back compares equal to the declaration that produced it. An item a concealed field hides from
 * the token is left out (an entry without the field would clear it on the next update), and a secret
 * field reads back as a `$NAME` reference keyed by the item's address, so a reordering never rebinds it.
 */
export async function snapshotList(
  decl: ErasedDecl<string>,
  section: SectionMeta<ListSectionKey>,
  ctx: PlanContext<ListEndpoints>,
): Promise<
  Result<{ value: UndeclaredPolicyList<object> | undefined; notes: string[] }, SectionFailure>
> {
  return safeTry(async function* () {
    const { key, noun, identity, lens } = decl;
    const live = yield* readLive(decl, ctx);
    const notes = live.foreign.map(({ name, reason }) =>
      leftOutOfSnapshot(`${key}[${name}]`, reason),
    );
    if (live.managed.length === 0) {
      return ok({ value: undefined, notes });
    }
    const items = yield* Result.combine(
      live.managed.map((item) =>
        lens.fromLive(item).map((comparable) => {
          const name = nameOf(comparable, identity.field);
          return { item, name, key: identity.fold(name) };
        }),
      ),
    );
    yield* liveByIdentity(
      section,
      noun,
      items,
      (item) => item.key,
      (item) => liveIdentity(item.name, decl.address(item.item)),
    );
    const judged = items.map((live) => ({
      ...live,
      undeclarable: dotSegmentNote(`${key}[${live.name}]`, Object.values(decl.address(live.item))),
    }));
    notes.push(...judged.flatMap((live) => live.undeclarable ?? []));
    const declarable = judged.filter((live) => live.undeclarable === null);
    const entries: object[] = [];
    for (const { item, name } of declarable) {
      const label = `${key}[${name}]`;
      const body = yield* await readItem(decl, ctx, item);
      const hidden = decl.concealed?.(body) ?? [];
      if (hidden.length > 0) {
        for (const { field, reason, remedy } of hidden) {
          notes.push(
            leftOutOfSnapshot(
              label,
              `${field} is not visible to this token (${reason}), and an entry without it would clear it on the next update; ${remedy} to read it back`,
            ),
          );
        }
        continue;
      }
      let entry = projectOntoSchema(decl.entry, yield* lens.fromLive(body)) as Fields;
      // An update-only key at its fresh value (`updateOnly` in decl.ts) says nothing a declaration needs.
      entry = withoutPaths(entry, updateOnlyAtFresh(decl, entry));
      for (const field of declaredSecrets(decl, entry)) {
        const id = Object.values(decl.address(item)).join("_");
        const { variable, reference } = snapshotSecretReference(noun, id);
        notes.push(
          unreadableSecretNote(`${label}.${field}`, `the ${noun} ${leafOf(field)}`, variable),
        );
        entry = withValueAt(entry, pathOf(field), reference);
      }
      entries.push(entry);
    }
    return ok({ value: declaredValue(section, entries, declarable.length > 0), notes });
  });
}
