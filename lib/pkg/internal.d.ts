/**
 * The internal entry: what the action, the CLI, and the tests import beyond the public library. Published as the
 * package's `./internal` subpath with no semver promise (a name here may move or go in any release), so a program
 * outside this repository imports from ./index.ts. Declaration-only, like the public entry: each name is defined in
 * the layer that owns it, and the two entries together are the only way the faces reach the rest of src/.
 */
import { AFFILIATIONS, ARCHIVED_FILTERS, ApiError, CentralFileProblem, DEFAULT_PRIVATE_REPOS, DEFAULT_SETTINGS_FILE, DOCUMENT_DIRECTIVE_KEYS, DiscoveryProblem, FILTER_INPUTS, FORKS_FILTERS, FoldedLayers, GitHubClient, INPUT_DECLS, InputDecl, InputName, Justification, KeyedListLayering, LayerProblem, MODES, Mode, MustBeNever, PRIVATE_REPORT_CHANNELS, PRIVATE_REPOS_POLICIES, PROBOT_PARITY_KEYS, PatResource, PlannedOpBase, PrivateReposPolicy, ProblemOf, PublicTargetView, RENDER_INPUTS, RENDER_ONLY_INPUTS, RENDER_REJECTED_INPUTS, RERUN_ADVICE, RenderableSnapshot, RepoResult, RepoRunOptions, RepoRunResult, RepoVisibility, ResolvedTargets, RunFlowConfig, SECRET_RESPONSE_WITHHELD, SECRET_TRANSPORT_WITHHELD, SNAPSHOT_INPUTS, SNAPSHOT_ONLY_INPUTS, SNAPSHOT_REJECTED_INPUTS, SNAPSHOT_SCHEMA_URL, SectionMeta, SectionPermission, SettingsProblem, SnapshotFileConfig, SnapshotResult, SnapshotRunOptions, TargetsConfig, Tolerance, TopLevelShape, TraceIo, UndeclaredPolicy, UndeclaredPolicyList, Unverifiable, VISIBILITY_FILTERS, applyMarkerInjection, capturingIo, createVisibilityResolver, denialPosture, foldLayers, grantFor, mergeLayers, parseSnapshotFileConfig, planRedaction, preflightProbe, publicDetail, quoteList, readGating, renderSnapshotYaml, resolveTargets, runForRepo, sectionOperations, skippedSectionKeys, snapshotFileDestination, toPublicView, validateSettingsDoc, writeGatedReads } from "./layers-9c04afb1.js";
import { Result } from "neverthrow";
/** The document as a fresh tree in the canonical order; the input is left as it was. */
export declare function canonicalDocument(document: Readonly<Record<string, unknown>>): Record<string, unknown>;
/**
 * The document's YAML, the one rendering the snapshot file and the merged file share. The walk rebuilds every node,
 * so the writer meets no shared object and emits no alias (an alias would trip the reader's cap on the next run).
 * `comment` is the text of a comment block ahead of the first key: the writer opens each of its lines with "#",
 * so no text can leave the comment.
 */
export declare function renderCanonicalYaml(document: Readonly<Record<string, unknown>>, comment?: string): string;
/**
 * The error is the filesystem's own reason; each caller names the input that chose the path. The staging file sits in
 * the destination's directory, spelled as the caller spelled it up to the leaf (a `link/..` segment is the OS's to
 * resolve, the same way for both names; a drive-relative `C:x` stays on that drive's current directory, which dirname
 * or join would turn into the drive root), under a short name of its own (the destination's leaf may already be at
 * NAME_MAX), and takes an existing regular destination's mode, so a replaced 0600 file stays 0600.
 */
export declare function writeReplacing(path: string, text: string): Result<void, string>;
export declare function getRepoFile(api: GitHubClient, slug: string, filePath: string): Promise<{
  content: string;
} | {
  missing: true;
} | {
  unproven: string;
} | {
  error: ApiError;
} | {
  failed: string;
}>;
/** The lookup key: one exact-titled report issue per repo, forever reused. */
export declare const ISSUE_TITLE = "[automated] settings-as-code: private settings report";
/** Makes the lookup one indexed request; the search API is eventually consistent and separately throttled, so it is never used. */
export declare const MARKER_LABEL = "settings-as-code-report";
/** The marker label as the injection declares it and the ensure-create posts it. */
export declare const MARKER_LABEL_CONFIG: {
  readonly name: "settings-as-code-report";
  readonly color: "0e2a47";
  readonly description: "managed by settings-as-code private reporting - do not remove";
};
export declare function countNoun(count: number, one: string, many: string): string;
export { AFFILIATIONS, ARCHIVED_FILTERS, type CentralFileProblem, DEFAULT_PRIVATE_REPOS, DEFAULT_SETTINGS_FILE, DOCUMENT_DIRECTIVE_KEYS, type DiscoveryProblem, FILTER_INPUTS, FORKS_FILTERS, type FoldedLayers, INPUT_DECLS, type InputDecl, type InputName, type Justification, type KeyedListLayering, type LayerProblem, MODES, type Mode, type MustBeNever, PRIVATE_REPORT_CHANNELS, PRIVATE_REPOS_POLICIES, PROBOT_PARITY_KEYS, type PatResource, type PlannedOpBase, type PrivateReposPolicy, type ProblemOf, type PublicTargetView, RENDER_INPUTS, RENDER_ONLY_INPUTS, RENDER_REJECTED_INPUTS, RERUN_ADVICE, type RenderableSnapshot, type RepoResult, type RepoRunOptions, type RepoRunResult, type RepoVisibility, type ResolvedTargets, type RunFlowConfig, SECRET_RESPONSE_WITHHELD, SECRET_TRANSPORT_WITHHELD, SNAPSHOT_INPUTS, SNAPSHOT_ONLY_INPUTS, SNAPSHOT_REJECTED_INPUTS, SNAPSHOT_SCHEMA_URL, type SectionMeta, type SectionPermission, type SettingsProblem, type SnapshotFileConfig, type SnapshotResult, type SnapshotRunOptions, type TargetsConfig, type Tolerance, type TopLevelShape, type TraceIo, type UndeclaredPolicy, type UndeclaredPolicyList, type Unverifiable, VISIBILITY_FILTERS, applyMarkerInjection, capturingIo, createVisibilityResolver, denialPosture, foldLayers, grantFor, mergeLayers, parseSnapshotFileConfig, planRedaction, preflightProbe, publicDetail, quoteList, readGating, renderSnapshotYaml, resolveTargets, runForRepo, sectionOperations, skippedSectionKeys, snapshotFileDestination, toPublicView, validateSettingsDoc, writeGatedReads };