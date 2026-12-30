/**
 * buildState overlay semantics and the write-to-read round trips. The round trips import the SECTIONS' real
 * flatteners (src/sections/branches, src/sections/environments), not local copies, so a transformer that drifts from its flattener fails here.
 */

import { describe, expect, test } from "bun:test";
import { subsetDiff } from "../../../src/engine/diff.js";
import { RuleNode } from "../../../src/sections/branches/graphql-ops.js";
import {
  bypassActorStrings,
  classicViewOfRule,
} from "../../../src/sections/branches/graphql-reads.js";
import { flattenProtection } from "../../../src/sections/branches/index.js";
import { flattenEnvironment } from "../../../src/sections/environments/index.js";
import { SECTIONS } from "../../../src/sections/registry.js";
import { DEFAULT_ROLE, roleForPermission } from "../../../src/sections/shared/roles.js";
import { TEAM_REPOSITORY_MEDIA_TYPE, teamsMockHandlers } from "../../sections/teams/mock.js";
import orgFixture from "../fixtures/org.json" with { type: "json" };
import repoFixture from "../fixtures/repo.json" with { type: "json" };
import { Rng } from "../generators/prng.js";
import { forEachSeed, seedsBelow } from "../generators/seed-property.js";
import { genScenario } from "../generators/single-scenario.js";
import { handlerTestContext } from "./handler-test-ctx.js";
import { decodeNodeId, mintAppNodeId, mintNodeId } from "./node-id.js";
import {
  applyRuleInput,
  applyRuleInputToLiteral,
  buildState,
  buildStateForSlug,
  bypassUser,
  collaboratorFromPut,
  completeInvitation,
  completeRule,
  environmentFromPut,
  invitationFromPut,
  LIST_MOCKS,
  type LiveState,
  type MockState,
  normalizePinnedSeed,
  protectionFromPut,
  ruleFromProtection,
  ruleWireNode,
  teamRepoFromPut,
} from "./state.js";

describe("buildState overlay semantics", () => {
  test("an undefined LiveState is the fixture repo and org passed through whole, the repo id re-stamped, no labels or rulesets, no pages", () => {
    const state = buildState(undefined, "org");
    expect({
      repo: state.repo,
      org: state.org,
      labels: state.labels,
      rulesets: state.rulesets,
      pages: state.pages,
    }).toEqual({
      repo: { ...repoFixture, node_id: mintNodeId("repo", repoFixture.full_name, "") },
      org: orgFixture,
      labels: [],
      rulesets: [],
      pages: null,
    });
  });

  // GitHub stores a team slug lowercase, so the section addresses "core-team" whatever the seed spelled;
  // a seed kept verbatim would be unreachable and the scenario would read as "team has no access".
  test("a mixed-case teams seed is reachable by the probe under GitHub's lowercase slug", () => {
    const state = buildState({ teams: { "Core-Team": { role_name: "maintain" } } }, "org");
    const response = teamsMockHandlers["teams.probe"](
      handlerTestContext("teams.probe", state, {
        params: { org: "e2e-owner", team_slug: "Core-Team", owner: "e2e-owner", repo: "e2e-repo" },
        headers: { accept: TEAM_REPOSITORY_MEDIA_TYPE },
      }),
    );
    expect(response.status).toBe(200);
    expect((response.body as { role_name: unknown }).role_name).toBe("maintain");
    expect(Object.keys(state.teams)).toEqual(["core-team"]);
  });

  test("two teams seeds folding to one slug fail loudly instead of one silently replacing the other", () => {
    expect(() =>
      buildState({ teams: { "Core-Team": { role_name: "write" }, "core-team": null } }, "org"),
    ).toThrow(/live_state\.teams: "Core-Team" and "core-team" both fold to the slug "core-team"/);
  });

  test("repo overlay wins field-by-field, deep-merging nested objects", () => {
    const state = buildState(
      { repo: { description: "overridden", permissions: { admin: false } } },
      "org",
    );
    expect(state.repo.description).toBe("overridden");
    expect(state.repo.permissions).toMatchObject({ admin: false, push: true, pull: true });
    expect(state.repo.default_branch).toBe("main");
  });

  test("labels.generate sugar produces count labels with the prefix and color", () => {
    const state = buildState(
      { labels: { generate: { count: 3, prefix: "area", color: "abcdef" } } },
      "org",
    );
    expect(state.labels).toHaveLength(3);
    expect(state.labels.map((l) => (l as Record<string, unknown>).name)).toEqual([
      "area-1",
      "area-2",
      "area-3",
    ]);
    for (const label of state.labels) {
      expect((label as Record<string, unknown>).color).toBe("abcdef");
    }
    const ids = new Set(state.labels.map((l) => (l as Record<string, unknown>).id));
    expect(ids.size).toBe(3);
  });

  test("a sparse list seed is completed with its family's declared defaults; a deploy key loses its comment", () => {
    // The defaults are the factory mock's own declaration, so the relation is "applied", not their values. The key
    // comment is stripped the way GitHub stores a created key, so a converging apply over a seeded key proves the
    // section compares algorithm + blob.
    const label = { name: "bug", color: "d73a4a" };
    const autolink = { key_prefix: "JIRA-", url_template: "https://j.example.com/<num>" };
    const state = buildState(
      {
        labels: [label],
        autolinks: [autolink],
        deploy_keys: [{ title: "bot", key: "ssh-ed25519 AAAAC3seedseedseed deploy@bot" }],
      },
      "org",
    );
    expect(state.labels[0]).toMatchObject({ ...LIST_MOCKS.labels.defaults, ...label });
    expect(state.autolinks[0]).toMatchObject({ ...LIST_MOCKS.autolinks.defaults, ...autolink });
    expect(state.deploy_keys.map((key) => key.key)).toEqual(["ssh-ed25519 AAAAC3seedseedseed"]);
  });

  test("a pinned seed id anywhere in the overlay is reserved before any family mints", () => {
    const state = buildState(
      {
        labels: [{ name: "minted" }, { name: "pinned", id: 90_000_001 }],
        autolinks: [{ key_prefix: "A-", url_template: "u" }],
        hooks: [{ config: { url: "https://example.test/hook" } }],
        invitations: [{ invitee: { login: "carol" } }],
        pull_bypass_list: [{ login: "dave" }],
        environment_branch_policies: { prod: [{ id: 90_000_000, name: "main", type: "branch" }] },
      },
      "org",
    );
    const ids = [
      ...state.labels,
      ...state.autolinks,
      ...state.hooks,
      ...state.invitations,
      ...state.pull_bypass_list,
      ...(state.environment_branch_policies.prod ?? []),
    ].map((item) => item.id as number);
    expect(ids).toContain(90_000_000);
    expect(ids).toContain(90_000_001);
    expect(new Set(ids).size).toBe(ids.length);
    expect(state.nextId).toBeGreaterThan(Math.max(...ids));
  });

  test("every id in a generated scenario's state is distinct, across every minting family", async () => {
    const mintingFamilies = (state: MockState) => [
      ...state.labels,
      ...state.autolinks,
      ...state.deploy_keys,
      ...state.hooks,
      ...state.invitations,
      ...state.pull_bypass_list,
    ];
    await forEachSeed(seedsBelow(25), (seed) => {
      const { scenario } = genScenario(new Rng(seed));
      const state = buildState(scenario.live_state, scenario.owner_kind ?? "org");
      const ids = mintingFamilies(state).map((item) => item.id as number);
      expect(ids.every((id) => typeof id === "number")).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
      expect(state.nextId).toBeGreaterThan(Math.max(0, ...ids));
    });
  });

  test("every section built on the list factory has a completion spec, and nothing else does", () => {
    // A factory module carries its declaration; its mock serves seeds through LIST_MOCKS, so a new
    // factory section without a spec would serve incomplete seeds until it lands here.
    const factoryKeys = SECTIONS.filter((section) => "decl" in section).map((s) => s.key);
    expect(Object.keys(LIST_MOCKS).sort()).toEqual([...factoryKeys].sort());
  });

  test("a seeded actions_retention replaces the default", () => {
    const seeded = buildState(
      { actions_retention: { days: 30, maximum_allowed_days: 400 } },
      "org",
    );
    expect(seeded.actions_retention).toEqual({ days: 30, maximum_allowed_days: 400 });
  });

  test("state is decoupled from the fixture: mutating it does not leak", () => {
    const a = buildState(undefined, "org");
    a.repo.description = "mutated";
    const b = buildState(undefined, "org");
    expect(b.repo.description).not.toBe("mutated");
  });

  test("reslugging one state's nested owner does not contaminate the fixture singleton", () => {
    // deepMerge shallow-copies the top level, so an uncloned fixture would alias state.repo.owner to the
    // module singleton and reslugRepo would write owner.login into every later build.
    const first = buildStateForSlug("e2e-owner/svc-a", { settingsYaml: null }, "org");
    expect((first.repo.owner as Record<string, unknown>).login).toBe("e2e-owner");
    const second = buildStateForSlug(
      "other-owner/svc-b",
      { settingsYaml: null, liveState: { repo: { description: "x" } } },
      "org",
    );
    expect((second.repo.owner as Record<string, unknown>).login).toBe("other-owner");
    const third = buildState(undefined, "org");
    expect((third.repo.owner as Record<string, unknown>).login).toBe("e2e-owner");
    expect(third.repo.full_name).toBe("e2e-owner/e2e-repo");
  });

  test("a seed key named __proto__ is data, as a YAML file can spell it: an own key after the merge, the owner still reslugged", () => {
    // Parsed, not a literal: `__proto__` in an object literal sets the prototype.
    const seed = JSON.parse('{"repo": {"owner": {"__proto__": {"example": true}}}}') as LiveState;
    const owner = buildState(seed, "org", "other-owner/svc").repo.owner as Record<string, unknown>;
    expect({
      proto: Object.getPrototypeOf(owner),
      ownKey: Object.getOwnPropertyDescriptor(owner, "__proto__")?.value,
      login: owner.login,
    }).toEqual({ proto: Object.prototype, ownKey: { example: true }, login: "other-owner" });
  });
});

describe("protectionFromPut round trip", () => {
  test("the engine flattener over protectionFromPut(payload) shows no drift", () => {
    const payload = {
      required_status_checks: { strict: true, contexts: ["all-green"] },
      enforce_admins: true,
      required_pull_request_reviews: {
        dismiss_stale_reviews: true,
        require_code_owner_reviews: false,
        required_approving_review_count: 2,
        require_last_push_approval: true,
        dismissal_restrictions: { users: ["alice"], teams: ["reviewers"], apps: [] },
        bypass_pull_request_allowances: { users: [], teams: ["admins"], apps: [] },
      },
      restrictions: { users: ["alice", "bob"], teams: ["reviewers"], apps: ["my-app"] },
      required_linear_history: true,
      allow_force_pushes: false,
      allow_deletions: false,
      block_creations: true,
      required_conversation_resolution: true,
      lock_branch: false,
      allow_fork_syncing: true,
    };
    // subsetDiff is exactly how the branches section compares declared protection against the flattened live GET.
    const flattened = flattenProtection(protectionFromPut(payload));
    expect(subsetDiff(payload, flattened, "protection")).toEqual([]);
  });

  test("a null core key is dropped from the GET shape", () => {
    const flattened = flattenProtection(
      protectionFromPut({ enforce_admins: false, restrictions: null }),
    );
    expect(flattened).toEqual({ enforce_admins: false });
  });

  test("required_signatures is dropped from the PUT shape (its sub-endpoint owns it)", () => {
    // GitHub's PUT silently discards the toggle, so the stored GET shape must not gain it.
    expect(protectionFromPut({ enforce_admins: true, required_signatures: true })).toEqual({
      enforce_admins: { enabled: true },
    });
  });
});

describe("branch protection rule projections", () => {
  test("the section's classicViewOfRule over ruleFromProtection shows no drift", () => {
    const payload = {
      enforce_admins: true,
      required_linear_history: true,
      allow_force_pushes: false,
      allow_deletions: false,
      block_creations: true,
      required_conversation_resolution: true,
      lock_branch: false,
      allow_fork_syncing: true,
      required_status_checks: { strict: true, contexts: ["all-green"] },
      required_pull_request_reviews: {
        required_approving_review_count: 2,
        require_code_owner_reviews: true,
        dismiss_stale_reviews: false,
        require_last_push_approval: true,
      },
    };
    const extras = {
      bypassForcePushActors: ["octocat", "e2e-owner/platform", "app/deploy-gate"],
      requiresDeployments: true,
      requiredDeploymentEnvironments: ["prod"],
    };
    const node = ruleFromProtection("main", protectionFromPut(payload), extras, "o/r");
    const view = classicViewOfRule(RuleNode.parse(node));
    expect(subsetDiff(payload, view, "protection")).toEqual([]);
    expect(view.force_push_bypassers).toEqual(["app/deploy-gate", "e2e-owner/platform", "octocat"]);
    expect(view.required_deployments).toEqual({ environments: ["prod"] });
    const decoded = decodeNodeId(String((node as Record<string, unknown>).id));
    expect(decoded).toEqual({ family: "rule", slug: "o/r", key: "main" });
  });

  test("required_signatures projects from the GET sub-resource shape", () => {
    const node = ruleFromProtection(
      "main",
      { enforce_admins: { enabled: true }, required_signatures: { enabled: true } },
      undefined,
      "o/r",
    );
    expect(classicViewOfRule(RuleNode.parse(node)).required_signatures).toBe(true);
  });

  test("a stored wildcard rule round-trips through ruleWireNode and the classic view", () => {
    const stored = completeRule({
      id: "RULE:release/*",
      pattern: "release/*",
      isAdminEnforced: true,
      requiresStatusChecks: true,
      requiresStrictStatusChecks: true,
      requiredStatusCheckContexts: ["ci"],
      bypassForcePushActors: ["octocat"],
    });
    const view = classicViewOfRule(RuleNode.parse(ruleWireNode(stored)));
    expect(view.enforce_admins).toBe(true);
    expect(view.required_status_checks).toEqual({ strict: true, contexts: ["ci"] });
    expect(view.force_push_bypassers).toEqual(["octocat"]);
    expect(view.required_deployments).toBeNull();
  });

  test("applyRuleInput decodes actor ids and mimics the environment silent drop", () => {
    const state = buildState({ environments: { prod: { name: "prod" } } }, "org");
    const stored = completeRule({ id: "RULE:release/*", pattern: "release/*" });
    const applied = applyRuleInput(
      stored,
      {
        branchProtectionRuleId: mintNodeId("rule", "e2e-owner/e2e-repo", "release/*"),
        isAdminEnforced: true,
        bypassForcePushActorIds: [
          mintNodeId("user", "e2e-owner/e2e-repo", "octocat"),
          mintNodeId("team", "e2e-owner/e2e-repo", "e2e-owner/platform"),
          mintAppNodeId("deploy-gate"),
        ],
        requiresDeployments: true,
        requiredDeploymentEnvironments: ["prod", "ghost"],
      },
      state,
    );
    expect(applied).toEqual({ ok: true });
    expect(stored.isAdminEnforced).toBe(true);
    expect(stored.bypassForcePushActors).toEqual([
      "octocat",
      "e2e-owner/platform",
      "app/deploy-gate",
    ]);
    // GitHub keeps only names of EXISTING environments and still succeeds; "ghost" must vanish so the
    // section's read-back check can catch it.
    expect(stored.requiredDeploymentEnvironments).toEqual(["prod"]);
    expect(bypassActorStrings(RuleNode.parse(ruleWireNode(stored)))).toEqual([
      "octocat",
      "e2e-owner/platform",
      "app/deploy-gate",
    ]);
  });

  test("applyRuleInput rejects an actor id the codec did not mint", () => {
    const state = buildState(undefined, "org");
    const stored = completeRule({ id: "RULE:release/*", pattern: "release/*" });
    const applied = applyRuleInput(stored, { bypassForcePushActorIds: ["MDQ6VXNlcjE="] }, state);
    expect(applied).toEqual({ bad: "MDQ6VXNlcjE=" });
  });

  test("applyRuleInputToLiteral splits twins onto the GET shape and extras", () => {
    const state = buildState(
      {
        branch_protection: { main: { enforce_admins: { enabled: false } } },
        environments: { prod: { name: "prod" } },
      },
      "org",
    );
    const applied = applyRuleInputToLiteral(state, "main", {
      branchProtectionRuleId: mintNodeId("rule", "e2e-owner/e2e-repo", "main"),
      isAdminEnforced: true,
      bypassForcePushActorIds: [mintNodeId("user", "e2e-owner/e2e-repo", "octocat")],
      requiresDeployments: true,
      requiredDeploymentEnvironments: ["prod", "ghost"],
    });
    expect(applied).toEqual({ ok: true });
    expect((state.branch_protection.main as Record<string, unknown>).enforce_admins).toEqual({
      enabled: true,
    });
    expect(state.branch_protection_graphql.main).toEqual({
      bypassForcePushActors: ["octocat"],
      requiresDeployments: true,
      requiredDeploymentEnvironments: ["prod"],
    });
  });
});

describe("environmentFromPut round trip", () => {
  // flattenEnvironment leaves the un-nested protection_rules on the object; subsetDiff (declared-keys-only,
  // exactly as the environments section uses it) ignores that undeclared key.
  test.each<[string, Record<string, unknown>, unknown[]]>([
    [
      "every protection key on",
      {
        wait_timer: 30,
        prevent_self_review: true,
        reviewers: [
          { type: "User", id: 101 },
          { type: "Team", id: 201 },
        ],
        deployment_branch_policy: { protected_branches: true, custom_branch_policies: false },
      },
      [
        { type: "wait_timer", wait_timer: 30 },
        {
          type: "required_reviewers",
          prevent_self_review: true,
          reviewers: [
            { type: "User", reviewer: { id: 101 } },
            { type: "Team", reviewer: { id: 201 } },
          ],
        },
      ],
    ],
    // GitHub creates no rule for the disabled values, and the flattener's baseline reads them back.
    ["the disabled values", { wait_timer: 0, prevent_self_review: false, reviewers: [] }, []],
    ["a null branch policy", { deployment_branch_policy: null }, []],
  ])(
    "%s: the engine flattener over environmentFromPut(payload) shows no drift",
    (_name, payload, rules) => {
      const get = environmentFromPut(payload);
      expect(get.protection_rules).toEqual(rules);
      expect(subsetDiff(payload, flattenEnvironment(get), "environments[production]")).toEqual([]);
    },
  );

  test("a null branch policy passes through as null, which subsetDiff alone would not notice", () => {
    // subsetDiff reads a declared null as absent, so the each-row above passes even if the mock drops the key.
    expect(
      environmentFromPut({ deployment_branch_policy: null }).deployment_branch_policy,
    ).toBeNull();
  });
});

describe("collaborator and team transformers map permission to role_name", () => {
  // Both route through roleForPermission with the sections' shared push default; a custom org role
  // name passes through untouched.
  test.each<[{ permission?: string }, string]>([
    [{ permission: "push" }, "write"],
    [{}, "write"],
    [{ permission: "security-team" }, "security-team"],
    [{ permission: "pull" }, "read"],
  ])("%o -> %s", (payload, role_name) => {
    expect(roleForPermission(payload.permission ?? DEFAULT_ROLE)).toBe(role_name);
    expect(collaboratorFromPut("alice", payload)).toMatchObject({ login: "alice", role_name });
    expect(teamRepoFromPut(payload)).toEqual({ role_name });
  });
});

describe("invitationFromPut round-trips the PUT permission into the invitation vocabulary", () => {
  const repo = { full_name: "e2e-owner/e2e-repo", owner: { login: "e2e-owner" } };

  test("the declared permission becomes the permissions string via roleForPermission", () => {
    const invitation = invitationFromPut(
      "alice",
      { permission: "push" },
      42,
      repo,
      "e2e-owner/e2e-repo",
    );
    expect((invitation.invitee as { login: string }).login).toBe("alice");
    expect(invitation.permissions).toBe(roleForPermission("push"));
    expect(invitation.permissions).toBe("write");
    // The section's converged-pending comparison reads exactly these two fields plus `expired`.
    expect(invitation.expired).toBe(false);
    expect(invitation.id).toBe(42);
  });

  test("defaults to push when permission is absent; a custom role clamps to its base grant", () => {
    expect(invitationFromPut("bob", {}, 1, repo, "e2e-owner/e2e-repo").permissions).toBe("write");
    // GitHub never reports a custom role name on an invitation (the permissions field is a spec enum).
    expect(
      invitationFromPut("carol", { permission: "security-team" }, 2, repo, "e2e-owner/e2e-repo")
        .permissions,
    ).toBe("write");
  });

  test("the scaffold derives identity fields from the target repo", () => {
    const invitation = invitationFromPut(
      "alice",
      { permission: "pull" },
      3,
      repo,
      "e2e-owner/e2e-repo",
    );
    expect((invitation.inviter as { login: string }).login).toBe("e2e-owner");
    expect(invitation.url).toBe("https://api.github.com/repos/e2e-owner/e2e-repo/invitations/3");
    // A clone, not the live reference: stored invitations must not mirror later repo mutations.
    expect(invitation.repository).toEqual(repo);
    expect(invitation.repository).not.toBe(repo);
  });
});

describe("completeInvitation", () => {
  const repo = { full_name: "e2e-owner/e2e-repo", owner: { login: "e2e-owner" } };

  test("a sparse seed keeps its own fields and gains the required scaffold", () => {
    const completed = completeInvitation(
      { invitee: { login: "dave" }, permissions: "read", expired: true },
      77,
      repo,
      "e2e-owner/e2e-repo",
    );
    expect(completed.id).toBe(77);
    expect(completed.permissions).toBe("read");
    expect(completed.expired).toBe(true);
    expect(completed.invitee).toEqual({
      login: "dave",
      id: 0,
      type: "User",
      site_admin: false,
    });
    expect(completed.created_at).toBe("2026-07-01T00:00:00Z");
  });

  test("a seeded id wins over the caller's", () => {
    expect(
      completeInvitation({ id: 5, invitee: { login: "x" } }, 99, repo, "e2e-owner/e2e-repo").id,
    ).toBe(5);
  });

  test("an explicit null invitee stays null (an email invitation)", () => {
    expect(
      completeInvitation({ invitee: null, permissions: "read" }, 6, repo, "e2e-owner/e2e-repo")
        .invitee,
    ).toBeNull();
  });

  test("a multi-repo target's seeded invitation derives from the re-slugged repo", () => {
    // Re-slugging must happen BEFORE family completion, or the scaffold bakes the fixture slug into its urls.
    const state = buildStateForSlug(
      "acme/payments",
      {
        settingsYaml: null,
        liveState: { invitations: [{ id: 9, invitee: { login: "dave" }, permissions: "read" }] },
      },
      "org",
    );
    const invitation = state.invitations[0] as Record<string, unknown>;
    expect(invitation.url).toBe("https://api.github.com/repos/acme/payments/invitations/9");
    expect((invitation.inviter as { login: string }).login).toBe("acme");
    expect((invitation.repository as { full_name: string }).full_name).toBe("acme/payments");
  });
});

describe("bypassUser", () => {
  test.each<[string, Record<string, unknown>, number, Record<string, unknown>]>([
    [
      "a sparse seed keeps its login and takes the caller's id",
      { login: "dave" },
      42,
      {
        id: 42,
        node_id: "MDQ6VXNlcj42",
        avatar_url: "https://avatars.githubusercontent.com/u/42?v=4",
        gravatar_id: "",
        url: "https://api.github.com/users/dave",
        html_url: "https://github.com/dave",
        type: "User",
        site_admin: false,
        login: "dave",
      },
    ],
    [
      "a seeded id wins over the caller's and drives the derived fields",
      { login: "x", id: 5 },
      99,
      {
        id: 5,
        node_id: "MDQ6VXNlcj5",
        avatar_url: "https://avatars.githubusercontent.com/u/5?v=4",
        gravatar_id: "",
        url: "https://api.github.com/users/x",
        html_url: "https://github.com/x",
        type: "User",
        site_admin: false,
        login: "x",
      },
    ],
    [
      "a seed's own scaffold fields win over the defaults",
      { login: "bot", type: "Bot", site_admin: true, url: "https://example.test/bot" },
      7,
      {
        id: 7,
        node_id: "MDQ6VXNlcj7",
        avatar_url: "https://avatars.githubusercontent.com/u/7?v=4",
        gravatar_id: "",
        url: "https://example.test/bot",
        html_url: "https://github.com/bot",
        type: "Bot",
        site_admin: true,
        login: "bot",
      },
    ],
  ])("%s", (_name, seed, id, expected) => {
    expect(bypassUser(seed, id)).toEqual(expected);
  });

  test("buildState completes pull_bypass_list seeds to the served shape under a minted id", () => {
    const state = buildState({ pull_bypass_list: [{ login: "dave" }] }, "org");
    const id = (state.pull_bypass_list[0] as { id?: unknown } | undefined)?.id;
    if (typeof id !== "number") {
      throw new Error(`the served bypass user carries no numeric id: ${JSON.stringify(id)}`);
    }
    expect(state.pull_bypass_list).toEqual([
      {
        id,
        node_id: `MDQ6VXNlcj${id}`,
        avatar_url: `https://avatars.githubusercontent.com/u/${id}?v=4`,
        gravatar_id: "",
        url: "https://api.github.com/users/dave",
        html_url: "https://github.com/dave",
        type: "User",
        site_admin: false,
        login: "dave",
      },
    ]);
  });
});

describe("mock node ids", () => {
  test.each([
    ["environment", "acme/api.service-1", "prod"],
    ["rule", "o/r", "branch:main:pattern"],
  ] as const)("mint/decode round-trips a %s id for %s with key %s", (family, slug, key) => {
    expect(decodeNodeId(mintNodeId(family, slug, key))).toEqual({ family, slug, key });
  });

  test("foreign ids do not decode", () => {
    // A GitHub-realistic legacy id, an arbitrary string, and an empty string: a mutation carrying only such
    // ids is a violation the pipeline can only raise if the codec refuses to guess.
    expect(decodeNodeId("MDU6TGFiZWw5MDAwMDAwMQ==")).toBeNull();
    expect(decodeNodeId("not-base64-at-all")).toBeNull();
    expect(decodeNodeId("")).toBeNull();
  });

  test("buildState stamps the repo node id with the fixture slug", () => {
    const state = buildState(undefined, "org");
    expect(decodeNodeId(String(state.repo.node_id))).toEqual({
      family: "repo",
      slug: "e2e-owner/e2e-repo",
      key: "",
    });
  });

  test("buildStateForSlug re-mints ids for the target slug, environments included", () => {
    const state = buildStateForSlug(
      "acme/private",
      { settingsYaml: null, liveState: { environments: { prod: { name: "prod" } } } },
      "org",
    );
    expect(decodeNodeId(String(state.repo.node_id))?.slug).toBe("acme/private");
    expect(decodeNodeId(String(state.environments.prod?.node_id))).toEqual({
      family: "environment",
      slug: "acme/private",
      key: "prod",
    });
  });

  test("generated labels and completed hooks name the TARGET slug in their urls", () => {
    const state = buildStateForSlug(
      "acme/private",
      {
        settingsYaml: null,
        liveState: {
          labels: { generate: { count: 2, prefix: "area", color: "abcdef" } },
          hooks: [{ config: { url: "https://example.test/hook" } }],
        },
      },
      "org",
    );
    for (const label of state.labels) {
      expect(String((label as Record<string, unknown>).url)).toContain("/repos/acme/private/");
    }
    const hook = state.hooks[0] as Record<string, unknown>;
    for (const field of ["url", "test_url", "ping_url", "deliveries_url"] as const) {
      expect(String(hook[field])).toContain("/repos/acme/private/hooks/");
    }
  });

  test("no fixture identity survives anywhere in a re-slugged repo body", () => {
    const state = buildStateForSlug("acme/private", { settingsYaml: null }, "org");
    const body = JSON.stringify(state.repo);
    expect(body).not.toContain("e2e-owner");
    expect(body).not.toContain("e2e-repo");
    expect(String(state.repo.html_url)).toBe("https://github.com/acme/private");
    expect(String((state.repo.owner as Record<string, unknown>).url)).toBe(
      "https://api.github.com/users/acme",
    );
  });

  test("re-slugging is exact for identities overlapping the fixture's", () => {
    // A sequential replace would re-match the old owner INSIDE a new identity that contains it.
    //   e2e-owner-fork/service  -> e2e-owner-fork-fork/service
    //   acme/my-e2e-owner-repo  -> acme/my-<owner>-repo
    const forkOwner = buildStateForSlug("e2e-owner-fork/service", { settingsYaml: null }, "org");
    expect(String(forkOwner.repo.html_url)).toBe("https://github.com/e2e-owner-fork/service");
    const nameCarrier = buildStateForSlug("acme/my-e2e-owner-repo", { settingsYaml: null }, "org");
    expect(String(nameCarrier.repo.html_url)).toBe("https://github.com/acme/my-e2e-owner-repo");
  });

  test("re-slugging rewrites only url fields, never seeded content", () => {
    const state = buildStateForSlug(
      "acme/private",
      {
        settingsYaml: null,
        liveState: { repo: { description: "forked from e2e-owner long ago" } },
      },
      "org",
    );
    expect(state.repo.description).toBe("forked from e2e-owner long ago");
  });
});

describe("normalizePinnedSeed", () => {
  test("strings take contiguous positions; explicit entries keep their holes", () => {
    expect(normalizePinnedSeed(["a", "b"])).toEqual([
      { name: "a", position: 1 },
      { name: "b", position: 2 },
    ]);
    // Explicit hole-y positions survive verbatim and come back rank-sorted: the layouts live GitHub produces after unpins.
    expect(
      normalizePinnedSeed([
        { name: "b", position: 5 },
        { name: "a", position: 2 },
      ]),
    ).toEqual([
      { name: "a", position: 2 },
      { name: "b", position: 5 },
    ]);
    expect(normalizePinnedSeed([{ name: "a", position: 3 }, "b"])).toEqual([
      { name: "a", position: 3 },
      { name: "b", position: 4 },
    ]);
  });

  test("buildState seeds the monotonic counter at the largest seeded position", () => {
    const state = buildState(
      {
        pinned_environments: [
          { name: "a", position: 2 },
          { name: "b", position: 5 },
        ],
      },
      "org",
    );
    expect(state._pinned_position_counter).toBe(5);
    expect(buildState(undefined, "org")._pinned_position_counter).toBe(0);
  });
});
