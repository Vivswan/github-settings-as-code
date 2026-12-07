import { describe, expect, test } from "bun:test";
import { err } from "neverthrow";
import { executePlan } from "../../../src/engine/execute.js";
import type { SectionInput } from "../../../src/sections/contract/declared.js";
import { planContext } from "../../../src/sections/contract/plan.js";
import { labelsSection } from "../../../src/sections/labels/index.js";
import { sectionModule } from "../../../src/sections/registry.js";
import { MockApi } from "../../mock-api.js";
import { NO_SECRETS, REPO, unwrap } from "../section-run.js";
import { validatedInput } from "../validated-input.js";

const LIST = "GET /repos/o/r/labels?per_page=100&page=1";
const liveLabels = [
  { name: "bug", color: "d73a4a", description: "Something isn't working" },
  { name: "stale", color: "ffffff", description: null },
];
const plan = async (api: MockApi, desired: SectionInput<"labels">) =>
  unwrap(
    await labelsSection.plan(
      planContext(labelsSection, api, REPO),
      validatedInput("labels", desired),
    ),
  );

describe("labels", () => {
  test("plans a create per missing label, an update per drifted one, and a delete per undeclared one, reading only", async () => {
    const api = new MockApi({ [LIST]: { data: liveLabels } });
    const result = await plan(api, [
      { name: "Bug", color: "#000000", description: "Something isn't working" },
      { name: "enhancement", color: "a2eeef" },
    ]);
    expect(result).toEqual({
      ops: [
        {
          role: "remove",
          params: { name: "stale" },
          describe: 'deleting undeclared label "stale"',
          drift: [
            "labels[stale]: undeclared - not in the settings file, so apply will DELETE it; add it to the settings file to keep it",
          ],
          change: 'DELETED undeclared label "stale"',
        },
        {
          role: "update",
          params: { name: "bug" },
          payload: { new_name: "Bug", color: "000000", description: "Something isn't working" },
          describe: 'updating label "Bug"',
          drift: [
            'labels[bug]: should be named "Bug" per the settings file; apply will rename it',
            'labels[Bug].color: declared "000000" != live "d73a4a"; apply will set the declared value',
          ],
          change: 'updated label "Bug"',
        },
        {
          role: "create",
          payload: { name: "enhancement", color: "a2eeef" },
          describe: 'creating label "enhancement"',
          drift: [
            "labels[enhancement]: missing - declared in the settings file but not on the repo; apply will create it",
          ],
          change: 'created label "enhancement"',
        },
      ],
      notes: [],
      drift: [],
    });
    expect(api.calls.map((c) => `${c.method} ${c.path}`)).toEqual([LIST]);
  });

  test("a missing label declared archived is created without the key, then archived by the PATCH, since the POST does not take it; declared active it is created alone", async () => {
    const api = new MockApi({ [LIST]: { data: [] } });
    const result = await plan(api, [
      { name: "legacy", color: "cccccc", archived: true },
      { name: "fresh", color: "eeeeee", archived: false },
    ]);
    expect(result.ops).toEqual([
      {
        role: "create",
        payload: { name: "legacy", color: "cccccc" },
        describe: 'creating label "legacy"',
        drift: [
          "labels[legacy]: missing - declared in the settings file but not on the repo; apply will create it",
        ],
        change: 'created label "legacy"',
      },
      {
        role: "update",
        params: { name: "legacy" },
        payload: { archived: true },
        describe: 'updating label "legacy" right after its create',
        drift: [
          "labels[legacy].archived: declared true, which the POST does not take; apply will set it right after the create",
        ],
        change: 'updated label "legacy" (archived, which the POST does not take)',
      },
      {
        role: "create",
        payload: { name: "fresh", color: "eeeeee" },
        describe: 'creating label "fresh"',
        drift: [
          "labels[fresh]: missing - declared in the settings file but not on the repo; apply will create it",
        ],
        change: 'created label "fresh"',
      },
    ]);
  });

  test("the update after a create is addressed by the created name: the rename target of a renaming entry", async () => {
    const api = new MockApi({ [LIST]: { data: [] } });
    const result = await plan(api, [{ name: "old", new_name: "legacy", archived: true }]);
    expect(result.ops.map((op) => [op.role, op.params, op.payload])).toEqual([
      ["create", undefined, { name: "legacy" }],
      ["update", { name: "legacy" }, { archived: true }],
    ]);
  });

  test("archived reads off archived_at: a live archived label declared active drifts to one PATCH, and an entry without the key leaves the live state alone", async () => {
    const archived = { description: null, archived_at: "2026-01-01T00:00:00Z" };
    const api = new MockApi({
      [LIST]: {
        data: [
          { name: "legacy", color: "cccccc", ...archived },
          { name: "retired", color: "dddddd", ...archived },
        ],
      },
    });
    const result = await plan(api, [
      { name: "legacy", color: "cccccc", archived: false },
      { name: "retired", color: "dddddd" },
    ]);
    expect(result.ops).toEqual([
      {
        role: "update",
        params: { name: "legacy" },
        payload: { new_name: "legacy", color: "cccccc", archived: false },
        describe: 'updating label "legacy"',
        drift: [
          "labels[legacy].archived: declared false != live true; apply will set the declared value",
        ],
        change: 'updated label "legacy"',
      },
    ]);
  });

  test("a declared archived_at equal to the live one (a reported key riding through) draws the reported note alone: no phantom, no update", async () => {
    const archivedAt = "2026-01-01T00:00:00Z";
    const api = new MockApi({
      [LIST]: {
        data: [{ name: "legacy", color: "cccccc", description: null, archived_at: archivedAt }],
      },
    });
    const result = await plan(api, [
      { name: "legacy", color: "cccccc", archived_at: archivedAt } as never,
    ]);
    expect(result).toEqual({
      ops: [],
      notes: [
        'labels[legacy]: "archived_at" is a value GitHub reports, not a setting it accepts ' +
          "(the GET returns it, neither the POST nor the PATCH takes it), so a declared value that " +
          "differs from the live one drifts on every check and its update re-runs on every apply " +
          "without converging; remove it from the settings file",
      ],
      drift: [],
    });
  });

  test("a matching label plans nothing: color case and '#' fold, and a live null description reads as empty", async () => {
    const api = new MockApi({ [LIST]: { data: liveLabels } });
    const result = await plan(api, {
      _undeclared: "keep",
      entries: [
        { name: "BUG", new_name: "bug", color: "#D73A4A", description: "Something isn't working" },
        { name: "stale", description: "" },
      ],
    });
    expect(result).toEqual({ ops: [], notes: [], drift: [] });
  });

  test("a declared key the live label lacks is drift plus a phantom note beside the update", async () => {
    const api = new MockApi({ [LIST]: { data: liveLabels } });
    const result = await plan(api, [{ name: "bug", colr: "000000", description: "" } as never]);
    expect(result).toEqual({
      ops: [
        {
          role: "remove",
          params: { name: "stale" },
          describe: 'deleting undeclared label "stale"',
          drift: [
            "labels[stale]: undeclared - not in the settings file, so apply will DELETE it; add it to the settings file to keep it",
          ],
          change: 'DELETED undeclared label "stale"',
        },
        {
          role: "update",
          params: { name: "bug" },
          payload: { new_name: "bug", description: "", colr: "000000" },
          describe: 'updating label "bug"',
          drift: [
            'labels[bug].description: declared "" != live "Something isn\'t working"; apply will set the declared value',
            'labels[bug].colr: declared "000000" but the API response has no such field (new or write-only field?)',
          ],
          change: 'updated label "bug"',
        },
      ],
      notes: [
        'labels[bug]: declared key "colr" does not exist on the live label, so if GitHub ignores it this update will re-run on every apply without converging. Fix the key name, or remove it from the settings file',
      ],
      drift: [],
    });
  });

  test("executing an update addresses the live name, url-encoded", async () => {
    const api = new MockApi({
      [LIST]: {
        data: [{ name: "autorelease: pending", color: "ededed", description: "x" }],
      },
    }).allowMutations("PATCH /repos/o/r/labels/*");
    const planned = await plan(api, [{ name: "autorelease: pending", color: "ffffff" }]);
    const execution = await executePlan(planned, labelsSection, api, REPO, {
      resolveSecret: () => {
        throw new Error("no secrets");
      },
    });
    expect(execution.status).toBe("applied");
    expect(api.mutations().map((m) => m.path)).toEqual([
      "/repos/o/r/labels/autorelease%3A%20pending",
    ]);
  });

  // Refusing only when the request is issued would delete the label planned before it, and show check mode a deletion plan.
  test('an undeclared live label named ".." refuses the whole plan before anything is reported or sent: its DELETE would resolve to the repository route', async () => {
    const api = new MockApi({
      [LIST]: {
        data: [
          { name: "old", color: "ededed", description: null },
          { name: "..", color: "ededed", description: null },
        ],
      },
    }).allowMutations("DELETE /repos/o/r/*");
    const guarded = sectionModule("labels");
    const planned = await guarded.plan(
      planContext(guarded, api, REPO),
      validatedInput("labels", []),
    );

    expect([planned, api.mutations()]).toEqual([
      err({
        kind: "refused",
        message:
          'labels: DELETE /repos/{owner}/{repo}/labels/{name} cannot be sent for name "..": as a URL path segment "." and ".." resolve to another API route. Rename or remove it on GitHub',
      }),
      [],
    ]);
  });

  test('apply never sends the DELETE of a live label named "..", whatever built the plan: the request guard is the second layer under the plan-time refusal', async () => {
    const api = new MockApi({
      [LIST]: { data: [{ name: "..", color: "ededed", description: null }] },
    }).allowMutations("DELETE /repos/o/r/*");
    const execution = await executePlan(await plan(api, []), labelsSection, api, REPO, NO_SECRETS);

    expect([execution, api.mutations()]).toEqual([
      {
        status: "failed",
        failure: {
          kind: "refused",
          message:
            'labels: DELETE /repos/{owner}/{repo}/labels/{name} cannot be sent for name "..": as a URL path segment "." and ".." resolve to another API route. Rename or remove it on GitHub',
        },
        changes: [],
        notes: [],
        landed: 0,
        unattempted: [],
      },
      [],
    ]);
  });

  test('under the keep policy a live label named ".." is noted with the one remedy that works: the settings file can neither declare nor delete it', async () => {
    const api = new MockApi({
      [LIST]: { data: [{ name: "..", color: "ededed", description: null }] },
    });

    expect(await plan(api, { _undeclared: "keep", entries: [] })).toEqual({
      ops: [],
      notes: [
        'label ".." exists on the repo but is not declared in the settings file; kept under "_undeclared: keep" - a name of "." or ".." can be neither declared nor deleted from the settings file, so rename or delete it on GitHub',
      ],
      drift: [],
    });
  });

  test("two entries resolving to the same label through their rename targets are a validate issue at the later new_name, so the document fails before any API call", () => {
    expect(
      labelsSection.validate([
        { name: "bug", new_name: "triage" },
        { name: "enhancement", new_name: "Triage" },
      ]),
    ).toEqual([
      {
        path: "[1].new_name",
        message:
          '"Triage" names the same label as "triage" declared earlier; keep exactly one entry per label',
      },
    ]);
  });
});
