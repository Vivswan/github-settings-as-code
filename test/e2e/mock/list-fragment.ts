/**
 * The mock fragment of a list section, derived from its declaration: the state transformers read
 * the identity, address, listing, and rename key the section plans with, so the mock cannot pair
 * or locate a resource differently. A section supplies only what the server owns.
 */

import {
  type ListEndpoints,
  type ListRoleName,
  type ListSectionKey,
  type ListSectionModule,
  updateRole,
} from "../../../src/sections/shared/list/decl.js";
import type { MockState } from "./state.js";
import { asObject, type Handler, type Json, noContent, ok, paged } from "./support.js";

export interface ListMockSpec {
  /** The MockState collection the section's live list is served from. */
  readonly collection: (state: MockState) => Json[];

  /** GET-shape fields the server fills on create when the body omits them (a label's color, its null description). */
  readonly defaults: Json;

  /** Minted on create and re-applied after every update, so a body can never set them; `siblings` is the repository's collection (the item itself included once stored), for a per-repository sequence like a milestone number. */
  readonly owned: (id: number, slug: string, item: Json, siblings: readonly Json[]) => Json;

  /** What the server holds unique per repository, so a create repeating it answers GitHub's 422: the folded identity field, or another key (deploy keys repeat titles but never material). */
  readonly unique: "identity" | ((item: Json) => string);

  /** A create GitHub refuses against the items already stored (an autolink prefix that begins, or is begun by, a live one): the 422 message, or undefined when the server accepts it; runs after the uniqueness rule. */
  readonly rejects?: (item: Json, siblings: readonly Json[]) => string | undefined;

  /** A body key the server does not store as is but turns into reported fields (a label's archived into archived_at and archived_by); runs on create, on update, and on a seed buildState completes, once the body has landed on the item and before `owned`. */
  readonly effects?: (item: Json, body: Json) => void;
}

/** The roles a dictionary declares, which the derived fragment serves - no update handler without an update role. */
type ListRole<Ends extends ListEndpoints> = keyof Ends & ListRoleName;

export function mockFragmentFor<
  K extends ListSectionKey,
  Ends extends ListEndpoints,
  Live extends object,
  F extends string,
  Key extends string,
  M extends string,
>(
  section: ListSectionModule<K, Ends, Live, F, Key, M>,
  spec: ListMockSpec,
): Record<`${K}.${ListRole<Ends>}`, Handler> {
  const { identity, address, endpoints, listing } = section.decl;
  const keyOf = (item: Json): string => identity.fold(String(item[identity.field]));
  const uniqueOf = spec.unique === "identity" ? keyOf : spec.unique;
  // The collection holds the GET shape the section parses, so the address
  // reads the same fields off a raw item.
  const addressOf = (item: Json): Readonly<Record<string, string>> => address(item as Live);
  // A path addressing by the identity field matches as GitHub folds it (PATCH /labels/Bug reaches "bug"); an id matches exactly.
  const sameAddress = (name: string, live: string, requested: string): boolean =>
    name === identity.field ? identity.fold(live) === identity.fold(requested) : live === requested;
  const locate = (state: MockState, param: (name: string) => string): Json | undefined =>
    spec
      .collection(state)
      .find((item) =>
        Object.entries(addressOf(item)).every(([name, value]) =>
          sameAddress(name, value, param(name)),
        ),
      );
  const update: Handler = ({ state, param, body }) => {
    const item = locate(state, param);
    if (item === undefined) {
      return { status: 404, body: { message: "Not Found" } };
    }
    const id = Number(item.id);
    // Only the rename key may move the identity; a body naming the identity
    // field directly is ignored, as are the server-owned fields (re-minted last).
    const { [identity.renameKey ?? identity.field]: name, ...fields } = asObject(body);
    if (identity.renameKey !== undefined) {
      delete fields[identity.field];
    }
    Object.assign(item, fields);
    if (name !== undefined) {
      item[identity.field] = name;
    }
    spec.effects?.(item, asObject(body));
    Object.assign(item, spec.owned(id, state.slug, item, spec.collection(state)));
    return ok(item);
  };
  const roles: Readonly<Record<string, Handler>> = {
    list: ({ state, query }) =>
      listing?.unpaginated === true
        ? ok(spec.collection(state))
        : paged(spec.collection(state), query, endpoints.list.pageSize),
    create: ({ state, body }) => {
      const payload = asObject(body);
      if (spec.collection(state).some((item) => uniqueOf(item) === uniqueOf(payload))) {
        // The section never creates one (an existing identity is updated or replaced, and
        // deploy_keys rejects reused material upfront), so this answers only other callers,
        // such as the private report's marker-label ensure.
        return { status: 422, body: { message: "Validation Failed" } };
      }
      const refused = spec.rejects?.(payload, spec.collection(state));
      if (refused !== undefined) {
        return { status: 422, body: { message: refused } };
      }
      const id = state.nextId++;
      const item: Json = { ...spec.defaults, ...payload };
      spec.effects?.(item, payload);
      Object.assign(item, spec.owned(id, state.slug, item, spec.collection(state)));
      spec.collection(state).push(item);
      return { status: 201, body: item };
    },
    ...(updateRole(endpoints) === undefined ? {} : { update }),
    remove: ({ state, param }) => {
      const item = locate(state, param);
      if (item === undefined) {
        return { status: 404, body: { message: "Not Found" } };
      }
      const items = spec.collection(state);
      items.splice(items.indexOf(item), 1);
      return noContent();
    },
  };
  // Object.fromEntries erases the key type; the record was built from exactly the declared roles.
  return Object.fromEntries(
    Object.entries(roles).map(([role, handler]) => [`${section.key}.${role}`, handler]),
  ) as Record<`${K}.${ListRole<Ends>}`, Handler>;
}
