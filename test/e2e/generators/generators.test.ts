import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import { describeRemoval, standaloneView } from "../../../src/engine/layers.js";
import { validateSettingsDoc } from "../../../src/engine/orchestrate.js";
import { SectionSelection } from "../../../src/engine/section-selection.js";
import { silentIo } from "../../../src/io.js";
import { describeProblem } from "../../../src/problem.js";
import { SECTION_KEYS, type SectionKey } from "../../../src/schema.js";
import { allEndpoints, sectionShape } from "../../../src/sections/registry.js";
import { grantablePermission } from "../mock/state.js";
import { collectYmlFiles, MASK_KEYS, parseScenario, type Scenario } from "../scenario.js";
import { genDiscoveryScenario } from "./discovery-scenario.js";
import { SECTION_PRIMARY_READ } from "./fault-targets.js";
import {
  entriesOf,
  type Json,
  LAYERING_DIRECTIVES,
  type LiveWitnessKind,
  REMOVE_KEY,
  UNDECLARED_KEY,
} from "./gen-support.js";
import {
  genInvalidSettings,
  INVALID_SETTINGS_CASES,
  NON_MAPPING_YAML,
  UNPARSEABLE_YAML,
} from "./invalid-settings.js";
import {
  genMergeScenario,
  MERGE_FEATURES,
  MERGE_REFUSAL_KINDS,
  mergeFeaturesOf,
  standaloneViewOf,
} from "./merge-scenario.js";
import {
  canariesOf,
  genMultiScenario,
  type MultiRepoMeta,
  ORG_GATED_SECTIONS,
} from "./multi-scenario.js";
import { predictDiscovery, predictMerge } from "./oracle.js";
import { Rng } from "./prng.js";
import { forEachSeed, seedsBelow } from "./seed-property.js";
import {
  ARTIFACT_TEST_RECIPIENT,
  genLiveWitness,
  genSettings,
  validateAgainstPublishedSchema,
  WITNESS_KINDS,
  WITNESS_SECTIONS,
} from "./settings.js";
import { genScenario, type ScenarioMeta } from "./single-scenario.js";

/** The protection keys the branches generator may draw; an unknown one is a generator edit the mock and oracle never saw. */
const KNOWN_PROTECTION_KEYS = new Set([
  "required_status_checks",
  "enforce_admins",
  "required_pull_request_reviews",
  "restrictions",
  "required_signatures",
  "required_linear_history",
  "force_push_bypassers",
  "required_deployments",
]);

/** Wildcard entries reconcile through GraphQL, whose translation table has no `restrictions`, so the generator must never draw these onto one. */
const WILDCARD_FORBIDDEN_KEYS = new Set(["restrictions", "required_signatures"]);

type Label = { name: string; color?: string; description?: string | null; new_name?: string };

type Milestone = { title: string; description?: string | null; state?: string; due_on?: string };

type Branch = { name: string; protection: Record<string, unknown> | null };

/** The minority draws of the branches generator, each of which must fire across seeds or its path would go unfuzzed without anything failing. */
type BranchDraw = "signatures" | "wildcards" | "bypassers" | "deployments";

/**
 * The three-way drift offenders of one generated section doc: the published schema, validateSettingsDoc, and the
 * section's zod shape; a witness section must also draw the bare list its live witness mirrors entry by entry,
 * never the wrapped form.
 */
function driftOffenders(key: SectionKey, seed: number): string[] {
  const value = genSettings(new Rng(seed * 7 + key.length), key);
  const doc = { [key]: value };
  const offenders: string[] = [];
  try {
    validateAgainstPublishedSchema(doc);
  } catch (error) {
    offenders.push(
      `${key} seed ${seed}: published schema rejected the doc: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const verdict = validateSettingsDoc(doc, "fuzz", SectionSelection.ALL, silentIo());
  if ("error" in verdict) {
    offenders.push(`${key} seed ${seed}: validateSettingsDoc rejected the doc: ${verdict.error}`);
  }
  const parsed = sectionShape(key).safeParse(value);
  if (!parsed.success) {
    offenders.push(
      `${key} seed ${seed}: zod shape rejected the generated value ${JSON.stringify(value)}: ${JSON.stringify(parsed.error.issues)}`,
    );
  }
  if ((WITNESS_SECTIONS as readonly string[]).includes(key) && !Array.isArray(value)) {
    offenders.push(
      `${key} seed ${seed}: witness section drew the wrapped form ${JSON.stringify(value)}`,
    );
  }
  return offenders;
}

/** Every protection key is a known one, and a wildcard entry carries none without a GraphQL translation. */
function expectKnownProtectionKeys(branch: Branch, wildcard: boolean, seed: number): void {
  for (const key of Object.keys(branch.protection ?? {})) {
    expect(
      KNOWN_PROTECTION_KEYS.has(key),
      `seed ${seed} branch "${branch.name}": generator drew unknown protection key "${key}"; add it to the allowed set or fix genSettings(branches)`,
    ).toBe(true);
    if (wildcard) {
      expect(
        WILDCARD_FORBIDDEN_KEYS.has(key),
        `seed ${seed} wildcard branch "${branch.name}": protection key "${key}" has no GraphQL translation, so a wildcard rule cannot carry it`,
      ).toBe(false);
    }
  }
}

/** One branches document's minority draws, each protection asserted against the known keys. */
function branchDraws(seed: number): BranchDraw[] {
  const draws: BranchDraw[] = [];
  const branches = genSettings(new Rng(seed), "branches") as Branch[];
  for (const branch of branches) {
    const wildcard = /[*?[]/.test(branch.name);
    if (wildcard) {
      draws.push("wildcards");
    }
    if (!branch.protection) {
      continue;
    }
    expectKnownProtectionKeys(branch, wildcard, seed);
    if ("required_signatures" in branch.protection) {
      expect(typeof branch.protection.required_signatures).toBe("boolean");
      draws.push("signatures");
    }
    if ("force_push_bypassers" in branch.protection) {
      draws.push("bypassers");
    }
    if ("required_deployments" in branch.protection) {
      draws.push("deployments");
    }
  }
  return draws;
}

/** Exactly one field diverges, measured against the POST-rename state; a diverging name flips the final name's case only. */
function expectOneLabelDivergence(declared: Label[], live: Label[]): void {
  let diverged = 0;
  for (const [j, label] of declared.entries()) {
    const entry = live[j] as Label;
    const finalName = label.new_name ?? label.name;
    if (entry.name !== finalName) {
      expect(entry.name.toLowerCase()).toBe(finalName.toLowerCase());
      diverged++;
    }
    if (label.color !== undefined && entry.color !== label.color) {
      diverged++;
    }
    if (label.description !== undefined && entry.description !== label.description) {
      diverged++;
    }
  }
  expect(diverged).toBe(1);
}

/**
 * An allowlist is a STRICT nonempty subset of the declared sections, so the excluded outcome is always reachable.
 * Input validation rejects a required section the allowlist excludes, so the generator must never pair the two.
 */
function expectAllowlistConsistent(
  scenario: Scenario,
  meta: ScenarioMeta,
  declared: Set<SectionKey>,
  seed: number,
): void {
  if (meta.onlySections === undefined) {
    return;
  }
  expect(meta.onlySections.length).toBeGreaterThan(0);
  expect(meta.onlySections.length).toBeLessThan(meta.sections.length);
  for (const key of meta.onlySections) {
    expect(declared.has(key)).toBe(true);
  }
  expect(scenario.inputs?.sections).toBe(meta.onlySections.join(","));
  for (const key of meta.requiredSections) {
    expect(
      meta.onlySections.includes(key),
      `seed ${seed}: required section "${key}" is excluded by the generated allowlist`,
    ).toBe(true);
  }
}

/**
 * A wildcard entry is a RULE (creatable through GraphQL), never a git branch; a declared literal branch must be
 * seeded, and a required-deployment environment must exist live, or the mock's silent-drop mimicry fails a
 * fully-granted apply.
 */
function expectBranchesSeeded(scenario: Scenario, seed: number): void {
  const branches = scenario.settings?.branches as Branch[] | undefined;
  if (!branches) {
    return;
  }
  const live = new Set((scenario.live_state?.branches as string[] | undefined) ?? []);
  const liveEnvironments = scenario.live_state?.environments ?? {};
  for (const b of branches) {
    if (/[*?[]/.test(b.name)) {
      expect(
        live.has(b.name),
        `seed ${seed}: wildcard branch "${b.name}" is a rule and must never be seeded as a git branch in live_state.branches`,
      ).toBe(false);
    } else {
      expect(
        live.has(b.name),
        `seed ${seed}: declared branch "${b.name}" is not seeded in live_state.branches, so the scenario would permanently drift`,
      ).toBe(true);
    }
    const deployments = b.protection?.required_deployments as
      | { environments: string[] }
      | null
      | undefined;
    for (const env of deployments?.environments ?? []) {
      expect(
        Object.keys(liveEnvironments),
        `seed ${seed}: branch "${b.name}" requires deployment environment "${env}" that live_state.environments never seeds`,
      ).toContain(env);
    }
  }
}

/** A declared workflow whose file is absent live would drift forever, so every declared path is seeded. */
function expectWorkflowsSeeded(scenario: Scenario, seed: number): void {
  const workflows = scenario.settings?.workflows as Array<{ path: string }> | undefined;
  if (!workflows) {
    return;
  }
  const livePaths = new Set(
    ((scenario.live_state?.workflows as Array<{ path: string }> | undefined) ?? []).map(
      (w) => w.path,
    ),
  );
  for (const w of workflows) {
    expect(
      livePaths.has(w.path),
      `seed ${seed}: declared workflow "${w.path}" is not seeded in live_state.workflows, so the scenario would permanently drift`,
    ).toBe(true);
  }
}

/** A raw-invalid target serves a settings_raw string of its kind, no settings object, and no canaries. */
function expectRawTargetSpec(
  scenario: Scenario,
  repo: MultiRepoMeta,
  raw: "unparseable" | "non-mapping",
  seed: number,
): void {
  const spec = scenario.repos?.[repo.slug] as {
    settings?: unknown;
    settings_raw?: string;
  };
  expect(
    typeof spec.settings_raw,
    `seed ${seed}: raw-invalid target ${repo.slug} serves no settings_raw string`,
  ).toBe("string");
  expect(
    spec.settings,
    `seed ${seed}: raw-invalid target ${repo.slug} also carries a settings object`,
  ).toBeUndefined();
  if (raw === "unparseable") {
    expect(() => parseYaml(spec.settings_raw as string)).toThrow();
  } else {
    const parsed: unknown = parseYaml(spec.settings_raw as string);
    expect(typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)).toBe(false);
  }
  expect(canariesOf(repo)).toEqual([]);
}

/** A missing target serves `settings: null`; a normal target's meta names exactly the sections its own file declares. */
function expectTargetSections(scenario: Scenario, repo: MultiRepoMeta, seed: number): void {
  const spec = scenario.repos?.[repo.slug] as { settings?: Record<string, unknown> | null };
  if (repo.target.kind === "missing") {
    expect(spec.settings, `seed ${seed}: ${repo.slug}`).toBeNull();
    return;
  }
  if (repo.target.kind !== "normal") {
    return;
  }
  expect([...repo.target.meta.sections].sort() as string[], `seed ${seed}: ${repo.slug}`).toEqual(
    Object.keys(spec.settings ?? {}).sort(),
  );
}

/**
 * The canary label is declared and mirrored live by NAME with a DIFFERENT description, so it drifts (check) or
 * updates (apply): the name reaches the apply change detail and the descriptions the check drift detail. The repo
 * canary is the live description, and the labels section must be predicted so the oracle expects the canary.
 */
function expectCanariesPlanted(scenario: Scenario, repo: MultiRepoMeta, canaries: string[]): void {
  const spec = scenario.repos?.[repo.slug] as {
    settings: Record<string, unknown> | null;
    live_state?: {
      labels?: Array<{ name?: string; description?: string }>;
      repo?: { description?: string };
    };
  };
  const nameCanary = canaries.find((c) => c.endsWith("-name"));
  const declaredDescCanary = canaries.find((c) => c.endsWith("-declared"));
  const liveDescCanary = canaries.find((c) => c.endsWith("-live"));
  const repoCanary = canaries.find((c) => c.endsWith("-repo"));
  const declared = spec.settings?.labels as
    | Array<{ name?: string; description?: string }>
    | undefined;
  const declaredCanary = declared?.find((l) => l.name === nameCanary);
  const liveCanary = spec.live_state?.labels?.find((l) => l.name === nameCanary);
  expect(declaredCanary?.description).toBe(declaredDescCanary);
  expect(liveCanary?.description).toBe(liveDescCanary);
  expect(declaredDescCanary).not.toBe(liveDescCanary); // guarantees drift
  expect(spec.live_state?.repo?.description).toBe(repoCanary);
  expect(repo.target.kind).toBe("normal");
  if (repo.target.kind === "normal") {
    expect(repo.target.meta.sections).toContain("labels");
  }
}

/** The directives address the fold; none may reach the written document. */
function expectNoDirectiveReaches(merged: Json): void {
  expect(merged._layering).toBeUndefined();
  for (const value of Object.values(merged)) {
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      expect((value as Record<string, unknown>)._layering).toBeUndefined();
    }
  }
}

describe("forEachSeed", () => {
  test("the aggregate sees the fixed seeds alone, or a fresh seed decides a surfaces-across-seeds assertion by luck", async () => {
    await forEachSeed(
      [3, 1, 2],
      (seed) => seed,
      (seen) => {
        expect(seen).toEqual([3, 1, 2]);
      },
    );
  });
});

describe("three-way drift detection", () => {
  test("every generated section doc passes schema, validateSettingsDoc, and its zod shape", async () => {
    for (const key of SECTION_KEYS) {
      await forEachSeed(seedsBelow(200), (i) => {
        const offenders = driftOffenders(key, i);
        expect(
          offenders,
          `generated section doc(s) drifting from schema, validator, or shape:\n  ${offenders.join("\n  ")}`,
        ).toEqual([]);
      });
    }
  });

  test("validateAgainstPublishedSchema rejects a section with the wrong type", () => {
    // The published schema is permissive about unknown top-level keys (the action rejects those at runtime), but it enforces each section's type.
    expect(() => validateAgainstPublishedSchema({ labels: "not-an-array" })).toThrow();
  });
});

describe("generator couplings and pools", () => {
  test("actions keeps selected_actions coupled to allowed_actions selected", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const actions = genSettings(new Rng(i), "actions") as Record<string, unknown>;
      if (actions.selected_actions !== undefined) {
        expect(actions.allowed_actions).toBe("selected");
      }
    });
  });

  test("branches protection payloads only use known keys, wildcards only translated ones", async () => {
    await forEachSeed(seedsBelow(200), branchDraws, (seen) => {
      const draws = seen.flat();
      expect(draws).toContain("signatures");
      expect(draws).toContain("wildcards");
      expect(draws).toContain("bypassers");
      expect(draws).toContain("deployments");
    });
  });

  test("labels never collide on name identities", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const labels = genSettings(new Rng(i), "labels") as Array<{ name: string }>;
      const names = labels.map((l) => l.name.toLowerCase());
      expect(new Set(names).size).toBe(names.length);
    });
  });

  test("hostile names surface across seeds", async () => {
    await forEachSeed(
      seedsBelow(100),
      (i) =>
        /pipe|quote|percent|space|unicode|éñ|slash|hash/.test(
          JSON.stringify(genSettings(new Rng(i), "labels")),
        ),
      (hostile) => {
        expect(hostile).toContain(true);
      },
    );
  });

  test("the knobbed non-witness sections emit both forms, every policy included", async () => {
    // The witness sections stay plain (the oracle refines from the witness alone); the others must draw every form across seeds.
    for (const key of ["collaborators", "rulesets", "webhooks"] as const) {
      const drawForm = (i: number): string => {
        const value = genSettings(new Rng(i), key);
        if (Array.isArray(value)) {
          return "plain";
        }
        const wrapper = value as { [UNDECLARED_KEY]?: string; entries: unknown[] };
        expect(Array.isArray(wrapper.entries)).toBe(true);
        return wrapper[UNDECLARED_KEY] ?? "(omitted)";
      };
      await forEachSeed(seedsBelow(400), drawForm, (forms) => {
        for (const form of ["plain", "keep", "delete", "(omitted)"]) {
          expect(forms, `${key} never drew the ${form} form`).toContain(form);
        }
      });
    }
  });
});

describe("genLiveWitness", () => {
  test("matching labels mirror every field the labels handler diffs", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const declared = genSettings(new Rng(i), "labels") as Label[];
      const witness = genLiveWitness(new Rng(i + 500), "labels", declared, "matching");
      expect(witness.kind).toBe("matching");
      const live = witness.state.labels as Label[];
      expect(live.length).toBe(declared.length);
      declared.forEach((label, j) => {
        // The name is compared verbatim (a case change is rename drift); color and description are diffed only when declared.
        expect(live[j]?.name).toBe(label.new_name ?? label.name);
        if (label.color !== undefined) {
          expect(live[j]?.color).toBe(label.color);
        }
        if (label.description !== undefined) {
          expect(live[j]?.description).toBe(label.description);
        }
      });
    });
  });

  test("witnesses seed the FINAL post-rename state for new_name labels", async () => {
    // The handler resolves new_name to a final name and reads any other live name as rename drift, so a matching
    // witness seeded at the source name would have the oracle predict clean while the engine PATCHes a rename.
    const declared: Label[] = [
      { name: "bug", new_name: "defect", color: "d73a4a", description: "broken" },
      { name: "keep", description: "kept" },
    ];
    const matching = genLiveWitness(new Rng(1), "labels", declared, "matching");
    const matchingLive = matching.state.labels as Label[];
    expect(matchingLive[0]?.name).toBe("defect");
    expect(matchingLive[0]?.color).toBe("d73a4a");
    expect(matchingLive[0]?.description).toBe("broken");
    expect(matchingLive[1]?.name).toBe("keep");
    await forEachSeed(seedsBelow(50), (i) => {
      const drift = genLiveWitness(new Rng(i), "labels", declared, "drift-update");
      expect(drift.kind).toBe("drift-update");
      expectOneLabelDivergence(declared, drift.state.labels as Label[]);
    });
    const extra = genLiveWitness(new Rng(2), "labels", declared, "extra-undeclared");
    expect((extra.state.labels as Label[])[0]?.name).toBe("defect");
  });

  test("matching witnesses mirror passthrough fields verbatim", () => {
    // Both handlers diff passthrough fields (the list engine compares the complete write, milestones every declared
    // field), so a witness built from a hardcoded field list would silently read as drift.
    const labels = [{ name: "a", tone: "warm" }];
    const labelWitness = genLiveWitness(new Rng(1), "labels", labels, "matching");
    expect((labelWitness.state.labels as Array<{ tone?: string }>)[0]?.tone).toBe("warm");
    const milestones = [{ title: "v1", closed_issues: 0 }];
    const milestoneWitness = genLiveWitness(new Rng(1), "milestones", milestones, "matching");
    const liveMilestone = (milestoneWitness.state.milestones as Array<Record<string, unknown>>)[0];
    expect(liveMilestone?.closed_issues).toBe(0);
  });

  test("labels drift-update perturbs exactly one declared field (or the name's case)", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const declared = genSettings(new Rng(i), "labels") as Label[];
      const witness = genLiveWitness(new Rng(i + 500), "labels", declared, "drift-update");
      expect(witness.kind).toBe("drift-update");
      const live = witness.state.labels as Label[];
      expect(live.length).toBe(declared.length);
      let drifted = 0;
      declared.forEach((label, j) => {
        const entry = live[j] as Label;
        const finalName = label.new_name ?? label.name;
        const renamed = entry.name !== finalName;
        if (renamed) {
          // The flipped name must keep its case-insensitive key, so the handler still matches the label and reads rename drift.
          expect(entry.name.toLowerCase()).toBe(finalName.toLowerCase());
        }
        const colorDrift = label.color !== undefined && entry.color !== label.color;
        const descriptionDrift =
          label.description !== undefined && entry.description !== label.description;
        if (renamed || colorDrift || descriptionDrift) {
          drifted++;
        }
      });
      expect(drifted).toBe(1);
    });
  });

  test("labels extra-undeclared adds exactly one undeclared label over a matching base", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const declared = genSettings(new Rng(i), "labels") as Label[];
      const witness = genLiveWitness(new Rng(i + 500), "labels", declared, "extra-undeclared");
      expect(witness.kind).toBe("extra-undeclared");
      const live = witness.state.labels as Label[];
      expect(live.length).toBe(declared.length + 1);
      const extra = live[live.length - 1] as Label;
      // The extra label matches no declared identity (case-insensitively), so the handler classifies it undeclared.
      expect(declared.some((l) => l.name.toLowerCase() === extra.name.toLowerCase())).toBe(false);
    });
  });

  test("matching milestones mirror every declared field, due_on included", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const declared = genSettings(new Rng(i), "milestones") as Milestone[];
      const witness = genLiveWitness(new Rng(i + 500), "milestones", declared, "matching");
      expect(witness.kind).toBe("matching");
      const live = witness.state.milestones as Milestone[];
      expect(live.length).toBe(declared.length);
      declared.forEach((milestone, j) => {
        const entry = live[j] as Milestone;
        expect(entry.title).toBe(milestone.title);
        // The handler diffs every DECLARED field; due_on omitted from a "matching" witness would read as drift,
        // and a declared day seeded verbatim would too: GitHub stores it as that day's Pacific midnight in UTC.
        if (milestone.state !== undefined) {
          expect(entry.state).toBe(milestone.state);
        }
        if (milestone.description !== undefined) {
          expect(entry.description).toBe(milestone.description);
        }
        if (milestone.due_on !== undefined) {
          expect(entry.due_on).toMatch(/^\d{4}-\d{2}-\d{2}T0[78]:00:00Z$/);
          expect(entry.due_on?.slice(0, 10)).toBe(milestone.due_on);
        }
      });
    });
  });

  test("milestones drift-update perturbs one declared field, or degrades to matching", async () => {
    const witnessKind = (i: number): LiveWitnessKind => {
      const declared = genSettings(new Rng(i), "milestones") as Milestone[];
      const witness = genLiveWitness(new Rng(i + 500), "milestones", declared, "drift-update");
      const live = witness.state.milestones as Milestone[];
      expect(live.length).toBe(declared.length);
      let diverged = 0;
      declared.forEach((milestone, j) => {
        const entry = live[j] as Milestone;
        expect(entry.title).toBe(milestone.title);
        for (const field of ["description", "state", "due_on"] as const) {
          const declared = milestone[field];
          // A stored due_on carries the declared day with GitHub's Pacific-midnight time, so only its day part can diverge.
          const live = field === "due_on" ? entry.due_on?.slice(0, 10) : entry[field];
          if (declared !== undefined && live !== declared) {
            diverged++;
          }
        }
      });
      if (witness.kind === "drift-update") {
        expect(diverged).toBe(1);
      } else {
        // The fallback: no milestone declares a perturbable field, so nothing can legitimately diverge.
        expect(witness.kind).toBe("matching");
        expect(diverged).toBe(0);
      }
      return witness.kind;
    };
    await forEachSeed(seedsBelow(200), witnessKind, (kinds) => {
      expect(kinds).toContain("drift-update");
    });
  });

  test("milestones reject the labels-only extra-undeclared kind", () => {
    expect(() =>
      genLiveWitness(new Rng(1), "milestones", [{ title: "v1" }], "extra-undeclared"),
    ).toThrow();
  });

  test("witness sentinels stay disjoint from every generator pool, for every witness section and kind", async () => {
    // The builders throw (assertSentinelDisjoint) on a collision, so building every kind over many seeds is the
    // assertion; the collision test below is its negative control.
    for (const key of WITNESS_SECTIONS) {
      for (const kind of WITNESS_KINDS[key]) {
        await forEachSeed(seedsBelow(300), (i) => {
          const declared = genSettings(new Rng(i), key);
          expect(() => genLiveWitness(new Rng(i + 500), key, declared, kind)).not.toThrow();
        });
      }
    }
  });

  test("a sentinel collision fails loudly instead of degrading the witness", () => {
    // "77" has no letters, so it is not case-flippable and the perturbation picker has exactly one candidate: the collision must fire.
    expect(() =>
      genLiveWitness(new Rng(1), "labels", [{ name: "77", color: "123456" }], "drift-update"),
    ).toThrow(/sentinel/);
    expect(() =>
      genLiveWitness(
        new Rng(1),
        "labels",
        [{ name: "77", description: "witness-drift" }],
        "drift-update",
      ),
    ).toThrow(/sentinel/);
    expect(() =>
      genLiveWitness(new Rng(1), "labels", [{ name: "zz-undeclared-witness" }], "extra-undeclared"),
    ).toThrow(/sentinel/);
    expect(() =>
      genLiveWitness(
        new Rng(1),
        "milestones",
        [{ title: "v1", description: "witness-drift" }],
        "drift-update",
      ),
    ).toThrow(/sentinel/);
  });
});

describe("SECTION_PRIMARY_READ", () => {
  test("every entry names a real GET endpoint of its own section", () => {
    // The fault fuzz asserts the fault FIRED, so a key drifting from the endpoint registry would fail every fault
    // iteration; this catches it at unit speed.
    const known = allEndpoints();
    for (const [section, key] of Object.entries(SECTION_PRIMARY_READ)) {
      const endpoint = known[key];
      if (endpoint === undefined) {
        throw new Error(`SECTION_PRIMARY_READ[${section}] names unknown endpoint "${key}"`);
      }
      expect(key.startsWith(`${section}.`)).toBe(true);
      // Faulting a write would depend on live state ever driving one, which is not guaranteed.
      expect(endpoint.route.startsWith("GET ")).toBe(true);
    }
  });
});

describe("genInvalidSettings", () => {
  const CATALOG_SEEDS = seedsBelow(200).map((i) => i * 13 + 1);

  test("every catalog case is rejected and the error names its token", async () => {
    for (const { name, build } of INVALID_SETTINGS_CASES) {
      await forEachSeed(CATALOG_SEEDS.slice(0, 25), (seed) => {
        const { doc, offendingToken } = build(new Rng(seed));
        const verdict = validateSettingsDoc(doc, "settings.yml", SectionSelection.ALL, silentIo());
        if (verdict.isOk()) {
          throw new Error(`case "${name}" produced a doc the validator accepts`);
        }
        const rendered = describeProblem(verdict.error);
        if (!rendered.includes(offendingToken)) {
          throw new Error(
            `case "${name}" token "${offendingToken}" missing from error: ${rendered}`,
          );
        }
      });
    }
  });

  test("no token is satisfied by a rejection that names only other keys", async () => {
    // A token that is a fragment of the error's own boilerplate (the known-sections list, the directive advice)
    // would be found whichever key the run refused, so its case could never fail.
    const decoy = validateSettingsDoc(
      { zzz_decoy: [], _zzz: "x" },
      "settings.yml",
      SectionSelection.ALL,
      silentIo(),
    );
    const boilerplate = describeProblem(decoy._unsafeUnwrapErr());
    // The control: the decoy prints both boilerplates, so the bare fragments a token must not be are found in it.
    expect(["label", "_layerin"].filter((bare) => boilerplate.includes(bare))).toEqual([
      "label",
      "_layerin",
    ]);

    for (const { name, build } of INVALID_SETTINGS_CASES) {
      await forEachSeed(CATALOG_SEEDS, (seed) => {
        const { offendingToken } = build(new Rng(seed));
        expect(boilerplate.includes(offendingToken), `${name}: ${offendingToken}`).toBe(false);
      });
    }
  });

  test("draws every catalog case over seeds", async () => {
    const catalog = INVALID_SETTINGS_CASES.map((c) => c.name);
    expect(new Set(catalog).size).toBe(catalog.length);
    await forEachSeed(
      seedsBelow(400),
      (i) => genInvalidSettings(new Rng(i)).name,
      (drawn) => {
        expect([...new Set(drawn)].sort()).toEqual([...catalog].sort());
      },
    );
  });

  test("the raw pools fail the way their names promise", () => {
    for (const raw of UNPARSEABLE_YAML) {
      expect(() => parseYaml(raw)).toThrow();
    }
    for (const raw of NON_MAPPING_YAML) {
      const parsed: unknown = parseYaml(raw);
      const isMapping = typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
      expect(isMapping).toBe(false);
    }
  });
});

describe("genScenario", () => {
  const KNOWN_MASK_KEYS = new Set<string>(MASK_KEYS);

  test("produces internally consistent, schema-valid scenarios with sound meta", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const { scenario, meta } = genScenario(new Rng(i));
      expect(() => validateAgainstPublishedSchema(scenario.settings)).not.toThrow();
      const declared = new Set(Object.keys(scenario.settings ?? {}) as SectionKey[]);
      for (const section of meta.requiredSections) {
        expect(
          declared.has(section),
          `seed ${i}: required section "${section}" is not declared in the generated settings`,
        ).toBe(true);
      }
      for (const key of Object.keys(meta.mask)) {
        expect(
          KNOWN_MASK_KEYS.has(key),
          `seed ${i}: generated mask carries unknown key "${key}"`,
        ).toBe(true);
      }
      expect([...meta.sections].sort()).toEqual([...declared].sort());
      expect(meta.sections.length).toBeGreaterThan(0);
      expect([403, 404, "fine_grained"]).toContain(meta.denialStyle);
      expectAllowlistConsistent(scenario, meta, declared, i);
    });
  });

  test("honors the sections option", async () => {
    await forEachSeed(seedsBelow(30), (i) => {
      const { scenario, meta } = genScenario(new Rng(i), { sections: ["labels"] });
      expect(Object.keys(scenario.settings ?? {})).toEqual(["labels"]);
      expect(meta.sections).toEqual(["labels"]);
    });
  });

  test("liveKinds records the seeded witness per section, and every kind surfaces", async () => {
    const witnessKinds = (i: number): LiveWitnessKind[] => {
      const kinds: LiveWitnessKind[] = [];
      const { scenario, meta } = genScenario(new Rng(i));
      for (const key of WITNESS_SECTIONS) {
        const kind = meta.liveKinds?.[key];
        if (kind === undefined) {
          // No witness: the family keeps absent live state (the create path).
          expect(scenario.live_state?.[key]).toBeUndefined();
          continue;
        }
        kinds.push(kind);
        expect(meta.sections).toContain(key);
        expect(Array.isArray(scenario.live_state?.[key])).toBe(true);
      }
      return kinds;
    };
    await forEachSeed(seedsBelow(300), witnessKinds, (seen) => {
      const kinds = seen.flat();
      expect(kinds).toContain("matching");
      expect(kinds).toContain("drift-update");
      expect(kinds).toContain("extra-undeclared");
    });
  });

  test("a personal account's collaborators declare only what its repository grants; an organization's keep maintain", async () => {
    // The runtime cannot refuse triage or maintain at parse (the owner is unknown until the repository read), so the
    // generator holds the line the mock's grant check draws, or a fully-granted apply on a personal account 422s.
    const ownerDraw = (i: number): string => {
      const { scenario, meta } = genScenario(new Rng(i));
      if (scenario.settings?.collaborators === undefined) {
        return "no collaborators";
      }
      const entries = entriesOf(scenario.settings.collaborators);
      if (meta.ownerKind === "user") {
        for (const entry of entries) {
          expect(grantablePermission("user", entry), `seed ${i}: ${JSON.stringify(entry)}`).toBe(
            true,
          );
        }
        return "personal";
      }
      return entries.some((entry) => entry.permission === "maintain")
        ? "organization maintain"
        : "organization";
    };
    await forEachSeed(seedsBelow(300), ownerDraw, (draws) => {
      expect(draws).toContain("personal");
      expect(draws).toContain("organization maintain");
    });
  });

  test("declared branches and workflows are present in live_state so they converge", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const { scenario } = genScenario(new Rng(i));
      expectBranchesSeeded(scenario, i);
      expectWorkflowsSeeded(scenario, i);
    });
  });
});

describe("genMultiScenario", () => {
  test("builds 2 to 5 valid targets with exactly one fileless", async () => {
    await forEachSeed(seedsBelow(100), (i) => {
      const { scenario, meta } = genMultiScenario(new Rng(i));
      expect(() => parseScenario(scenario, `m-${i}`)).not.toThrow();
      expect(meta.repos.length).toBeGreaterThanOrEqual(2);
      expect(meta.repos.length).toBeLessThanOrEqual(5);
      const fileless = meta.repos.filter((r) => r.target.kind === "missing");
      expect(fileless.length).toBe(1);
    });
  });

  test("a raw-settings target serves settings_raw, opts out of nothing, and plants no canaries", async () => {
    const rawKinds = (i: number): string[] => {
      const raws: string[] = [];
      const { scenario, meta } = genMultiScenario(new Rng(i));
      for (const repo of meta.repos) {
        if (repo.target.kind !== "raw-invalid") {
          continue;
        }
        raws.push(repo.target.raw === "unparseable" ? "unparseable" : "non-mapping");
        expectRawTargetSpec(scenario, repo, repo.target.raw, i);
      }
      return raws;
    };
    await forEachSeed(seedsBelow(400), rawKinds, (seen) => {
      const raws = seen.flat();
      expect(raws).toContain("unparseable");
      expect(raws).toContain("non-mapping");
    });
  });

  test("the fileless target runs exactly the defaults' sections; every other target exactly its own", async () => {
    // The defaults document is applied whole to the fileless target and never merged into one that has a file, so no
    // normal target's meta gains (or nulls) a section it did not declare itself.
    await forEachSeed(seedsBelow(100), (i) => {
      const { scenario, meta } = genMultiScenario(new Rng(i));
      expect(meta.defaults).toEqual({
        sections: Object.keys(scenario.defaults_file ?? {}) as SectionKey[],
        mask: {},
        mode: meta.mode,
        policy: meta.policy,
        ownerKind: "org",
        denialStyle: scenario.denial_style ?? "fine_grained",
        requiredSections: [],
        orgMask: meta.globalMask,
      });
      for (const repo of meta.repos) {
        expectTargetSections(scenario, repo, i);
      }
    });
  });

  test("the redaction flag follows the mechanical rule per target", async () => {
    const redacts = (i: number): boolean => {
      const { scenario, meta } = genMultiScenario(new Rng(i));
      const redact = meta.privateRepos === "redact";
      for (const repo of meta.repos) {
        const expected =
          redact &&
          repo.slug !== meta.selfSlug &&
          (repo.visibility !== "public" || repo.probeDenied);
        expect(
          repo.redaction.kind === "redacted",
          `seed ${i}: target ${repo.slug} (visibility ${repo.visibility}, probeDenied ${repo.probeDenied}, policy ${meta.privateRepos}) stamped redaction "${repo.redaction.kind}" but the mechanical rule says ${expected ? "redacted" : "shown"}`,
        ).toBe(expected);
      }
      expect(scenario.inputs?.private_repos).toBe(meta.privateRepos);
      return redact;
    };
    await forEachSeed(seedsBelow(200), redacts, (seen) => {
      expect(seen).toContain(true);
      expect(seen).toContain(false);
    });
  });

  test("private_report is only a delivering channel under redact, and the input echoes the meta", async () => {
    // The config rejects a delivering channel (issue or artifact) + private-repos: show, so the generator picks them
    // only under redact. The artifact channel alone forwards a report-public-key.
    const channel = (i: number): string => {
      const { scenario, meta } = genMultiScenario(new Rng(i));
      if (meta.privateReport === "issue") {
        expect(meta.privateRepos).toBe("redact");
        expect(scenario.inputs?.private_report).toBe("issue");
        expect(scenario.inputs?.report_public_key).toBeUndefined();
      } else if (meta.privateReport === "artifact") {
        expect(meta.privateRepos).toBe("redact");
        expect(scenario.inputs?.private_report).toBe("artifact");
        // Without a valid recipient the config rejects the run before it starts: a vacuous fuzz iteration.
        expect(scenario.inputs?.report_public_key).toBe(ARTIFACT_TEST_RECIPIENT);
      } else {
        // `none` is the default, so the input is left unset.
        expect(scenario.inputs?.private_report).toBeUndefined();
        expect(scenario.inputs?.report_public_key).toBeUndefined();
      }
      return meta.privateReport;
    };
    await forEachSeed(seedsBelow(300), channel, (channels) => {
      expect(channels).toContain("issue");
      expect(channels).toContain("artifact");
      expect(channels).toContain("none");
    });
  });

  test("a redact run always has at least one redacted target (non-vacuous leak check)", async () => {
    // One non-missing target is forced private under redact, so the forbidden set is never empty.
    await forEachSeed(seedsBelow(300), (i) => {
      const { meta } = genMultiScenario(new Rng(i));
      if (meta.privateRepos !== "redact") {
        return;
      }
      expect(meta.repos.some((r) => r.redaction.kind === "redacted")).toBe(true);
    });
  });

  test("the forced-private target is fully granted so its canary provably flows", async () => {
    // Under apply + fail a single denied section read preflight-aborts the whole target and renders nothing, so the
    // forced-private leak target clears its mask. Other private targets keep random masks, so at LEAST one redacted
    // target must be fully granted (the forced one).
    await forEachSeed(seedsBelow(300), (i) => {
      const { scenario, meta } = genMultiScenario(new Rng(i));
      if (meta.privateRepos !== "redact") {
        return;
      }
      const fullyGrantedRedacted = meta.repos.some((r) => {
        if (r.redaction.kind !== "redacted" || r.redaction.canaries.length === 0) {
          return false;
        }
        const spec = scenario.repos?.[r.slug] as { permissions?: Record<string, string> };
        return Object.keys(spec.permissions ?? {}).length === 0;
      });
      expect(fullyGrantedRedacted).toBe(true);
    });
  });

  test("redacted targets carry unique canaries planted into their settings and live state", async () => {
    const plantsCanary = (i: number): boolean => {
      let planted = false;
      const { scenario, meta } = genMultiScenario(new Rng(i));
      for (const repo of meta.repos) {
        if (repo.redaction.kind !== "redacted") {
          continue;
        }
        const canaries = repo.redaction.canaries;
        if (canaries.length === 0) {
          // Only a normal target has surfaces to plant into: a redacted missing or raw-invalid target legitimately has none.
          expect(repo.target.kind).not.toBe("normal");
          continue;
        }
        planted = true;
        expectCanariesPlanted(scenario, repo, canaries);
      }
      return planted;
    };
    await forEachSeed(seedsBelow(200), plantsCanary, (seen) => {
      expect(seen).toContain(true);
    });
  });
});

describe("genDiscoveryScenario", () => {
  test("every pool carries at least one non-public repo (non-vacuous leak check)", async () => {
    // Discovery always runs under redact; an all-public pool would hand the leak invariant an empty forbidden set.
    await forEachSeed(seedsBelow(300), (i) => {
      const { meta } = genDiscoveryScenario(new Rng(i));
      expect(meta.privateRepos).toBe("redact");
      expect(meta.pool.some((r) => (r.visibility ?? "public") !== "public")).toBe(true);
    });
  });
});

describe("seed determinism (byte-equal JSON)", () => {
  // Two draws from one seed must serialize byte-identically, or a --seed replay diverges from the failing run.
  // The multi and discovery cases project .scenario, the part a seeded replay re-executes.
  const cases: Array<{ name: string; draw: () => unknown }> = [
    { name: "genInvalidSettings", draw: () => genInvalidSettings(new Rng(5)) },
    { name: "genScenario", draw: () => genScenario(new Rng(42)) },
    { name: "genMultiScenario", draw: () => genMultiScenario(new Rng(9)).scenario },
    { name: "genDiscoveryScenario", draw: () => genDiscoveryScenario(new Rng(31)).scenario },
    { name: "genMergeScenario", draw: () => genMergeScenario(new Rng(77)) },
  ];
  test.each(cases)("$name is deterministic for a seed", ({ draw }) => {
    expect(JSON.stringify(draw())).toBe(JSON.stringify(draw()));
  });
});

describe("battery forces (constructed eligibility, never rejection-sampled)", () => {
  test("issue-report force always yields the delivering issue channel", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const { meta } = genMultiScenario(new Rng(i), "issue-report");
      expect(meta.privateRepos).toBe("redact");
      expect(meta.privateReport).toBe("issue");
    });
  });

  test("idempotence-eligible force pins apply, none-channel, no raw, empty masks", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const { scenario, meta } = genMultiScenario(new Rng(i), "idempotence-eligible");
      expect(meta.mode).toBe("apply");
      expect(meta.privateReport).toBe("none");
      // The global mask is cleared too: a globally denied teams section under fail policy would preflight-abort the fixpoint proof.
      expect(scenario.token_permissions).toBeUndefined();
      expect(meta.repos.some((r) => r.target.kind === "raw-invalid")).toBe(false);
      for (const repo of meta.repos) {
        if (repo.target.kind === "normal") {
          expect(Object.keys(repo.target.meta.mask)).toEqual([]);
        }
      }
    });
  });

  test("plain-first-target force keeps index 0 fault-victim-eligible", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const { meta } = genMultiScenario(new Rng(i), "plain-first-target");
      expect(meta.privateRepos).toBe("show");
      const first = meta.repos[0];
      if (first === undefined) {
        throw new Error("genMultiScenario built no repos");
      }
      expect(first.target.kind).not.toBe("raw-invalid");
      expect(canariesOf(first)).toEqual([]);
    });
  });

  test("converges force always yields a non-empty kept set", async () => {
    await forEachSeed(seedsBelow(200), (i) => {
      const { scenario, meta } = genDiscoveryScenario(new Rng(i), "converges");
      expect(predictDiscovery(meta.pool, meta.filters).length).toBeGreaterThan(0);
      expect(scenario.discovery?.inputs).toEqual({});
    });
  });
});

describe("dead-corner knobs", () => {
  test("code scanning declares each optional field within its schema enum, runner_label only when labeled", async () => {
    const optionalFields = (i: number): string[] => {
      const fields: string[] = [];
      const cfg = genSettings(new Rng(i), "code_scanning_default_setup") as Record<string, unknown>;
      if (cfg.threat_model !== undefined) {
        fields.push("threat_model");
        expect(["remote", "remote_and_local"]).toContain(cfg.threat_model as string);
      }
      if (cfg.runner_type !== undefined) {
        expect(["standard", "labeled"]).toContain(cfg.runner_type as string);
      }
      if (cfg.runner_label !== undefined) {
        fields.push("runner_label");
        expect(cfg.runner_type).toBe("labeled");
      }
      if (cfg.runner_type === "labeled") {
        expect(cfg.runner_label).toBe("e2e-runner");
      }
      return fields;
    };
    await forEachSeed(seedsBelow(300), optionalFields, (seen) => {
      const fields = seen.flat();
      expect(fields).toContain("threat_model");
      expect(fields).toContain("runner_label");
    });
  });

  test("every denial style surfaces across seeds, 404 included", async () => {
    await forEachSeed(
      seedsBelow(300),
      (i) => genScenario(new Rng(i)).meta.denialStyle,
      (styles) => {
        expect([...new Set<string | number>(styles)].sort()).toEqual(
          [403, 404, "fine_grained"].sort(),
        );
      },
    );
  });

  test("the excluded outcome is reachable: allowlists surface across seeds", async () => {
    await forEachSeed(
      seedsBelow(300),
      (i) => genScenario(new Rng(i)).meta.onlySections !== undefined,
      (allowlisted) => {
        expect(allowlisted).toContain(true);
      },
    );
  });

  test("the multi global mask varies ONLY org_members, and rides token_permissions", async () => {
    const hasGlobalMask = (i: number): boolean => {
      const { scenario, meta } = genMultiScenario(new Rng(i));
      const global = scenario.token_permissions;
      if (global !== undefined) {
        expect(Object.keys(global)).toEqual(["org_members"]);
        // Every normal target's oracle meta carries the SAME global mask as orgMask, so mock and oracle grade one effective mask.
        for (const repo of meta.repos) {
          if (repo.target.kind === "normal") {
            expect(repo.target.meta.orgMask).toEqual(global);
          }
        }
      }
      return global !== undefined;
    };
    await forEachSeed(seedsBelow(300), hasGlobalMask, (seen) => {
      expect(seen).toContain(true);
    });
  });

  test("a globally denied org gate strips org-gated sections from the forced-private canary target", async () => {
    // teams under org_members: none is denied whatever the per-slug mask says, so the canary target drops it; otherwise
    // a preflight abort eats the canary and the counterfactual reads vacuous.
    //   forced target  -> carries the guarantee, so the pin addresses forcedPrivateSlug
    //   unforced roll  -> can also produce a redacted empty-mask target, and that one may keep teams
    expect(ORG_GATED_SECTIONS.has("teams")).toBe(true);
    const hasShape = (i: number): boolean => {
      const { scenario, meta } = genMultiScenario(new Rng(i));
      if (scenario.token_permissions?.org_members !== "none") {
        return false;
      }
      const forced = meta.repos.find((repo) => repo.slug === meta.forcedPrivateSlug);
      if (forced === undefined || forced.target.kind !== "normal") {
        return false;
      }
      for (const key of forced.target.meta.sections) {
        expect(ORG_GATED_SECTIONS.has(key)).toBe(false);
      }
      return true;
    };
    await forEachSeed(seedsBelow(600), hasShape, (seen) => {
      expect(seen).toContain(true);
    });
  });

  test("a GHES base prefix surfaces occasionally on both generators", async () => {
    await forEachSeed(
      seedsBelow(300),
      (i) => ({
        single: genScenario(new Rng(i)).scenario.base_prefix === "/api/v3",
        multi: genMultiScenario(new Rng(i)).scenario.base_prefix === "/api/v3",
      }),
      (seen) => {
        expect(seen.map((prefixed) => prefixed.single)).toContain(true);
        expect(seen.map((prefixed) => prefixed.multi)).toContain(true);
      },
    );
  });
});

describe("genMergeScenario", () => {
  const SEEDS = seedsBelow(300);
  // Each battery below runs hundreds of generator draws, the heaviest probing the validator per layer: near bun's 5 s default on a loaded runner.
  const MERGE_TIMEOUT = 20_000;

  test(
    "produces schema-valid mode: render scenarios whose layers the runner files in meta order",
    async () => {
      await forEachSeed(SEEDS, (seed) => {
        const { scenario, meta } = genMergeScenario(new Rng(seed));
        expect(() => parseScenario(scenario, `seed-${seed}`)).not.toThrow();
        expect(scenario.inputs?.mode).toBe("render");
        expect(meta.layers.length).toBeGreaterThanOrEqual(2);
        expect(meta.layers.length).toBeLessThanOrEqual(5);
        // The runner writes settings_layers[i] as layer-i.yml and settings as settings.yml, the names the action's refusals and notices carry.
        const below = scenario.settings_layers ?? [];
        expect(below.length).toBe(meta.layers.length - 1);
        below.forEach((doc, i) => {
          expect(meta.layers[i]).toEqual({ name: `layer-${i}.yml`, doc });
        });
        expect(meta.layers[meta.layers.length - 1]).toEqual({
          name: "settings.yml",
          doc: scenario.settings as Record<string, unknown>,
        });
        expect(meta.layering).toBe(scenario.inputs?.layering ?? "deep");
      });
    },
    MERGE_TIMEOUT,
  );

  test(
    "the oracle's boundary read agrees with the generator's refusal intent, layer by layer",
    async () => {
      const refuses = (seed: number): boolean => {
        const { meta } = genMergeScenario(new Rng(seed));
        const prediction = predictMerge(meta);
        if (meta.refusal === undefined) {
          expect(prediction.kind, `seed ${seed}: an admitted stack read as refused`).not.toBe(
            "refused",
          );
          return false;
        }
        expect(prediction, `seed ${seed}: ${meta.refusal.kind}`).toEqual({
          kind: "refused",
          layer: meta.refusal.layer,
        });
        return true;
      };
      await forEachSeed(SEEDS, refuses, (seen) => {
        expect(seen.filter((refused) => refused).length).toBeGreaterThan(20);
      });
    },
    MERGE_TIMEOUT,
  );

  test(
    "a predicted merged document is valid and survives the YAML round trip the runner compares through",
    async () => {
      const merges = (seed: number): boolean => {
        const { meta } = genMergeScenario(new Rng(seed));
        const prediction = predictMerge(meta);
        if (prediction.kind !== "merged") {
          return false;
        }
        const verdict = validateSettingsDoc(
          prediction.merged,
          "merged",
          SectionSelection.ALL,
          silentIo(),
        );
        expect("error" in verdict ? verdict.error : undefined, `seed ${seed}`).toBeUndefined();
        expect(parseYaml(stringifyYaml(prediction.merged))).toEqual(prediction.merged);
        expectNoDirectiveReaches(prediction.merged);
        return true;
      };
      await forEachSeed(SEEDS, merges, (seen) => {
        expect(seen.filter((merged) => merged).length).toBeGreaterThan(150);
      });
    },
    MERGE_TIMEOUT,
  );

  test(
    "every merge feature and every refusal kind surfaces across seeds",
    async () => {
      const drawn = (seed: number): { features: readonly string[]; refusal?: string } => {
        const { meta } = genMergeScenario(new Rng(seed));
        if (meta.refusal !== undefined) {
          expect(meta.features).toEqual(["refused"]);
        }
        return { features: meta.features, refusal: meta.refusal?.kind };
      };
      await forEachSeed(SEEDS, drawn, (seen) => {
        const features = new Set(seen.flatMap((draw) => draw.features));
        const refusals = new Set(seen.map((draw) => draw.refusal));
        expect(MERGE_FEATURES.filter((feature) => !features.has(feature))).toEqual([]);
        expect(MERGE_REFUSAL_KINDS.filter((kind) => !refusals.has(kind))).toEqual([]);
      });
    },
    MERGE_TIMEOUT,
  );

  test(
    "forces construct their eligibility: a pinned run layering, or the named refusal",
    async () => {
      await forEachSeed(seedsBelow(60), (seed) => {
        for (const layering of LAYERING_DIRECTIVES) {
          const { scenario, meta } = genMergeScenario(new Rng(seed), {
            force: { kind: "valid", layering },
          });
          expect(scenario.inputs?.layering).toBe(layering);
          expect(meta.refusal).toBeUndefined();
          // The whole point of the force: the battery compares a document.
          expect(predictMerge(meta).kind, `seed ${seed} ${layering}`).toBe("merged");
        }
        for (const refusal of MERGE_REFUSAL_KINDS) {
          const { meta } = genMergeScenario(new Rng(seed), { force: { kind: "refused", refusal } });
          if (meta.refusal === undefined) {
            throw new Error(`seed ${seed}: the ${refusal} force produced no refused layer`);
          }
          expect(meta.refusal.kind).toBe(refusal);
          expect(predictMerge(meta)).toEqual({ kind: "refused", layer: meta.refusal.layer });
        }
      });
    },
    MERGE_TIMEOUT,
  );

  test("honors the sections option", async () => {
    const pool: SectionKey[] = ["labels", "rulesets", "milestones", "pages"];
    await forEachSeed(seedsBelow(60), (seed) => {
      const { meta } = genMergeScenario(new Rng(seed), { sections: pool });
      for (const layer of meta.layers) {
        for (const key of Object.keys(layer.doc)) {
          expect(
            key === "_layering" || key === "_undeclared" || (pool as string[]).includes(key),
            `seed ${seed}: ${key}`,
          ).toBe(true);
        }
      }
    });
  });
});

describe("standaloneViewOf (the harness's per-layer view)", () => {
  test("agrees with the engine's standaloneView: the two directives go, every value stays, null included", () => {
    // The harness's view decides which generated layers are valid on their own; a document it judges differently from
    // the engine would either hide a fold the run refuses or refuse a layer the run accepts.
    const doc: Json = {
      _layering: "replace",
      pages: null,
      interaction_limits: null,
      actions: null,
      repository: { description: null, has_wiki: false },
      labels: {
        _undeclared: null,
        _layering: "deep",
        entries: [
          { name: "bug", description: null },
          { name: "old", [REMOVE_KEY]: true },
        ],
      },
      rulesets: [
        {
          name: "main",
          bypass_actors: null,
          rules: [{ type: "deletion", [REMOVE_KEY]: true }, { type: "x" }],
        },
        { name: "gone", [REMOVE_KEY]: true },
      ],
      milestones: { _layering: "shallow", entries: [{ title: "v1", due_on: null }] },
      environments: [
        {
          name: "prod",
          wait_timer: null,
          deployment_branch_policy: null,
          variables: {
            _undeclared: "keep",
            entries: [
              { name: "A", value: null },
              { name: "B", [REMOVE_KEY]: true },
            ],
          },
          secrets: [{ name: "C", [REMOVE_KEY]: true }],
        },
      ],
      branches: [{ name: "main", protection: null, extra: null }],
      custom_properties: [{ property_name: "team", value: null, note: null }],
      // An own __proto__ key, as a YAML file can spell it: a document field, not the entry's prototype.
      ...(JSON.parse('{"actions": {"__proto__": {"a": null, "b": 1}}}') as Json),
    };
    const view = standaloneViewOf(doc);
    expect(view).toEqual(standaloneView(doc).doc as Json);
    expect(Object.hasOwn(view.actions as object, "__proto__")).toBe(true);
    expect(JSON.stringify(view)).not.toContain(REMOVE_KEY);
  });
});

describe("mergeFeaturesOf (the axes read off a finished stack)", () => {
  // The feature read pairs a layer's labels with the held ones the way the fold does: through every claim, the rename
  // target included, and only against what the fold still holds. The controls are stacks the pairing must NOT see.
  // A higher null is the section's or the key's value, so the section stays held and a later declaration over it is an
  // override.
  const site = { build_type: "workflow", source: { branch: "main", path: "/" } };
  const cases: Array<[string, Record<string, unknown>[], string[]]> = [
    [
      "a higher label naming a held rename target pairs through the alias",
      [{ labels: [{ name: "a", new_name: "b" }] }, { labels: [{ name: "b" }] }],
      ["override", "union-labels", "label-rename-union"],
    ],
    [
      "the alias pairing folds case too",
      [{ labels: [{ name: "a", new_name: "b" }] }, { labels: [{ name: "B" }] }],
      ["override", "union-labels", "label-case-fold", "label-rename-union"],
    ],
    [
      "a higher rename claiming a held name pairs through its current name",
      [{ labels: [{ name: "a" }] }, { labels: [{ name: "a", new_name: "z" }] }],
      ["override", "union-labels", "label-rename-union"],
    ],
    [
      "a superseded label is not held: a later layer naming it pairs with nothing",
      [
        { labels: [{ name: "a", new_name: "b" }] },
        { labels: [{ name: "b" }] },
        { labels: [{ name: "A" }] },
      ],
      ["override", "union-labels", "label-rename-union"],
    ],
    [
      "a higher rename claiming two held labels reads its case fold off the second one too",
      [{ labels: [{ name: "a" }, { name: "b" }] }, { labels: [{ name: "B", new_name: "a" }] }],
      ["override", "union-labels", "label-case-fold", "label-rename-union"],
    ],
    [
      "the same pairing read in the other held order",
      [{ labels: [{ name: "b" }, { name: "a" }] }, { labels: [{ name: "B", new_name: "a" }] }],
      ["override", "union-labels", "label-case-fold", "label-rename-union"],
    ],
    [
      "control: disjoint names pair with nothing",
      [{ labels: [{ name: "a" }] }, { labels: [{ name: "b" }] }],
      ["override", "union-labels"],
    ],
    [
      "control: a same-name pairing without a rename is not a rename union",
      [{ labels: [{ name: "a" }] }, { labels: [{ name: "A" }] }],
      ["override", "union-labels", "label-case-fold"],
    ],
    [
      "control: under replace nothing is held to pair with",
      [
        { labels: [{ name: "a", new_name: "b" }] },
        { labels: { _layering: "replace", entries: [{ name: "b" }] } },
      ],
      ["override", "wrapper-layering-replace"],
    ],
    [
      "a null over a held pages declaration is the section's value",
      [{ pages: site }, { pages: null }],
      ["null-section"],
    ],
    [
      "a pages declaration above the null overrides it",
      [
        { pages: site },
        { pages: null },
        { pages: { build_type: "legacy", source: { branch: "gh-pages", path: "/" } } },
      ],
      ["override", "null-section"],
    ],
  ];
  test.each(cases)("%s", (_name, docs, expected) => {
    const layers = docs.map((doc, i) => ({
      name: i === docs.length - 1 ? "settings.yml" : `layer-${i}.yml`,
      doc,
    }));
    const always: string[] = ["run-layering-deep", "run-undeclared-default"];
    expect(mergeFeaturesOf(layers, "deep", false)).toEqual(
      MERGE_FEATURES.filter((feature) => always.includes(feature) || expected.includes(feature)),
    );
  });
});

describe("merge oracle against the curated merge scenarios", () => {
  // The hand-written scenarios pin what the dialect means; the oracle's own fold must reproduce every pinned document
  // exactly, or the fuzz would be checking the engine against a mirror of itself.
  const files = collectYmlFiles(join(import.meta.dir, "..", "scenarios")).filter((file) =>
    basename(file).startsWith("render-"),
  );
  // A test.each over an emptied corpus runs nothing; the guard fails the file by name instead.
  if (files.length < 3) {
    throw new Error(
      `the e2e scenario corpus carries ${files.length} render-* scenario(s); the three curated merge scenarios are the floor`,
    );
  }

  test.each(files.map((file) => [basename(file), file]))(
    "%s: the oracle's fold reproduces expect.rendered",
    (_name, file) => {
      const scenario = parseScenario(parseYaml(readFileSync(file, "utf8")), file);
      const layers = [
        ...(scenario.settings_layers ?? []).map((doc, i) => ({ name: `layer-${i}.yml`, doc })),
        { name: "settings.yml", doc: scenario.settings as Record<string, unknown> },
      ];
      const prediction = predictMerge({
        layers,
        layering: scenario.inputs?.layering ?? "deep",
        undeclared: scenario.inputs?.undeclared,
        features: [],
      });
      // A refusal scenario pins the exit and the message; the oracle must refuse the same layer.
      if (scenario.expect.exit_code !== 0) {
        expect(prediction).toEqual({ kind: "refused", layer: "settings.yml" });
        return;
      }
      // Without a pinned document this comparison is vacuous; the corpus guard above cannot tell.
      if (scenario.expect.rendered === undefined) {
        throw new Error(`${file}: a curated render scenario must pin expect.rendered`);
      }
      expect(prediction.kind).toBe("merged");
      if (prediction.kind === "merged") {
        expect(prediction.merged).toEqual(scenario.expect.rendered);
        // Every notice the fold predicts is one the scenario pins on stdout, in the action's words (the e2e run itself
        // catches the converse, a pinned line the engine never prints).
        for (const notice of prediction.notices) {
          expect(scenario.expect.stdout_contains ?? []).toContain(describeRemoval(notice));
        }
      }
    },
  );
});
