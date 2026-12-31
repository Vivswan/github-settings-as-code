/**
 * The public entry: the documented library, and nothing else. Every name here has a row in docs/reference/library.md
 * (test/library/public-surface.test.ts derives the pin from that page), and a rename is a major. The action, the
 * CLI, and the tests reach the rest of src/ through ./internal.ts, the entry with no semver promise.
 */
import { Result } from "neverthrow";
import { AnnotationLevel, ApiError, ApiErrorKind, ArtifactUploader, CentralTarget, ClientAnswer, CollectedLine, ConfigEnv, DEFAULT_API_VERSION, DEFAULT_DISCOVERY_FILTERS, DenialPolicy, DiscoveryFilters, EndpointDecl, ExcludePattern, FinishedRender, FinishedSnapshot, FoldOptions, GitHubApi, GitHubApiOptions, GitHubClient, GraphqlOp, GraphqlOpDecl, InputReader, Io, Layer, LayerProblem, Layering, ListOptions, MaskPair, MultiConfig, OnMissingPermission, OutputName, PAGE_SIZE, PlainTyped, PlanContext, PrivateReportChannel, Problem, ProblemOf, RUN_RESULTS, RemoteTarget, RemovalNotice, RenderConfig, RenderableSnapshot, RepoRef, RepoRunOptions, RepoRunResult, RequestMark, Route, RunCapabilities, RunConfig, RunOutcome, SECTIONS, SECTION_KEYS, SectionFailure, SectionInput, SectionKey, SectionModule, SectionOutcome, SectionPlan, SectionSelection, SectionSnapshot, SectionSnapshotOutcome, SettingsFile, SettingsFileRole, SettingsProblem, SettingsSource, SingleConfig, SingleOutcome, SnapshotConfig, SnapshotContext, SnapshotResult, TaggedEndpoint, Target, TargetOutcome, UNDECLARED_POLICY_SECTIONS, UndeclaredPolicy, UndeclaredPolicySection, ValidatedBrand, ValidatedInput, ValidatedSettings, allEndpoints, allGraphqlOps, classifyApiError, collectingIo, compileExcludePattern, concludeRender, concludeRun, concludeSnapshot, dedupeTargets, deliverArtifactReport, describeProblem, describeRemoval, discoverRepos, encryptReport, endpointMethod, endpointPath, failRun, isPermissionError, isRateLimitError, maskRegistry, openReportChannel, parseConfig, parseRecipient, parseRepoSlug, planContext, prefixedIo, readLayerFiles, redactRanges, runMulti, runRender, runSingle, runSnapshot, sectionGrant, sectionModule, silentIo, snapshotContext, worstOf } from "./layers-9c04afb1.js";
export declare function resolveCentralTargets(reposDir: string, adminOwner: string): Result<{
  targets: CentralTarget[];
  warnings: string[];
}, ProblemOf<"repos-dir-missing" | "repos-dir-unreadable" | "repos-dir-invalid-files">>;
export declare function parseReposInput(raw: string): Result<{
  repos: RepoRef[];
  discover: boolean;
}, ProblemOf<"repos-input-wildcard-mixed" | "repos-input-invalid-entries">>;
/** What a face hands the executor; the config carries everything else. */
interface RunDeps {
  /** The face's sink for every line, output, and summary block. */
  readonly io: Io;
  /** Opens the client a config's token authorizes; a merge never asks for one. */
  readonly createClient: (token: string, io: Io, apiVersion: string) => GitHubClient;
  /** The artifact channel's uploader; parseConfig refuses that channel for a face that declares no upload capability. */
  readonly uploader?: ArtifactUploader;
}
/**
 * How a run ended: its exit code, and the problem it ended in when it never reached a target (the outputs and the
 * error line are already through `deps.io`; the command line's --json envelope carries the problem's text beside them).
 */
interface RunEnd {
  readonly exitCode: number;
  readonly fatal?: Problem;
}
export declare function executeRun(cfg: RunConfig, deps: RunDeps): Promise<RunEnd>;
/** The knobs every verb over a document takes. */
interface ValidateOptions {
  /** How the document is named in problems and warnings; a file path, usually. */
  source?: string;
  /** The `sections` allowlist: an unknown top-level key outside a non-empty one is a warning, not an error. */
  sections?: SectionSelection;
  /** Where the warnings print; without one they come back as the report's `log`. */
  io?: Io;
  /** The action's `undeclared` input: the fallback policy below a list's wrapper and the file's own; unset by default. */
  undeclared?: UndeclaredPolicy;
  /** Who authored the document: "operator" (the default) honors `$NAME` secret references, "target" refuses them. */
  secretSource?: SettingsSource;
}
interface ValidateReport {
  settings: ValidatedSettings;
  log: CollectedLine[];
}
/** Validate a parsed document into the branded settings every other verb takes. */
export declare function validateSettings(doc: unknown, options?: ValidateOptions): Result<ValidateReport, SettingsProblem>;
interface MergeOptions {
  /** How the merged document is named in problems and warnings. */
  source?: string;
  /** How the list sections fold across layers; the action's `layering` input, "deep" unless set. */
  layering?: FoldOptions["layering"];
  /** The action's `undeclared` input: the fallback policy below a list's wrapper and the file's own; unset by default. */
  undeclared?: UndeclaredPolicy;
  /** Where the warnings and notices print; without one they come back as the report's `log`. */
  io?: Io;
}
/** The fold's result: the merged document, its removal notices, and the file text mode: render writes, byte for byte. */
interface MergeReport {
  settings: ValidatedSettings;
  notices: RemovalNotice[];
  yaml: string;
  log: CollectedLine[];
}
/** Fold an ordered list of layers into one validated document, as mode: render does. */
export declare function mergeSettings(layers: readonly Layer[], options?: MergeOptions): Result<MergeReport, SettingsProblem | LayerProblem>;
/** The knobs a run over one repository takes, each defaulted as the action's input of the same name. */
interface RepositoryOptions {
  sections?: SectionSelection;
  onMissingPermission?: RepoRunOptions["onMissingPermission"];
  io?: Io;
  secretEnv?: RepoRunOptions["secretEnv"];
}
type CheckOptions = RepositoryOptions;
type ApplyOptions = RepositoryOptions;
/** The engine's result plus every line the run printed when the caller brought no Io of their own. */
interface RepositoryReport extends RepoRunResult {
  log: CollectedLine[];
}
type CheckReport = RepositoryReport;
type ApplyReport = RepositoryReport;
/** Plan and diff every active section without writing. */
export declare function checkRepository(client: GitHubClient, repo: RepoRef, settings: ValidatedSettings, options?: CheckOptions): Promise<CheckReport>;
/** Execute the plan: the repository converges on the document. */
export declare function applyRepository(client: GitHubClient, repo: RepoRef, settings: ValidatedSettings, options?: ApplyOptions): Promise<ApplyReport>;
/** The knobs a snapshot takes: the same three, since a snapshot never writes. */
interface SnapshotOptions {
  sections?: SectionSelection;
  onMissingPermission?: RepoRunOptions["onMissingPermission"];
  io?: Io;
}
/**
 * The engine's snapshot result plus the file text mode: snapshot would write
 * (absent exactly when the result is failed, which carries no document), the
 * moment the reads began (`takenAt`: the file carries no date, and the report
 * is the library's summary, so it states the moment where the action's summary
 * and notice do), and every line the run printed when the caller brought no Io
 * of their own.
 */
type SnapshotReport = ((RenderableSnapshot & {
  yaml: string;
}) | (Extract<SnapshotResult, {
  result: "failed";
}> & {
  yaml?: never;
})) & {
  takenAt: string;
  log: CollectedLine[];
};
/** Read one repository's supported sections back as a settings document and its rendered file. */
export declare function snapshotRepository(client: GitHubClient, repo: RepoRef, options?: SnapshotOptions): Promise<SnapshotReport>;
/** Snapshot several repositories in order, one report each; a failed target never stops the rest. */
export declare function snapshotRepositories(client: GitHubClient, repos: readonly RepoRef[], options?: SnapshotOptions): Promise<SnapshotReport[]>;
/**
 * `logLevel: "error"` is load-bearing: at its default, building the object reports a collection used as a mapping
 * key through process.emitWarning, quoting its values straight to stderr, which nothing here redacts. The document's
 * own warnings (an unresolved tag, an anchor ending in ":") are never forwarded. Empty and null documents become {}.
 *
 * `merge: true` resolves `<<` merge keys as the Probot app's js-yaml did; off, the key survives as literal data.
 *
 * The catch is the parser's contract: an unresolved alias or an alias bomb surfaces while the object is built.
 */
export declare function parseSettingsDoc(raw: string): Result<unknown, ProblemOf<"yaml-invalid">>;
export declare function readSettingsFile(path: string, role: SettingsFileRole): Result<unknown, ProblemOf<"settings-file-unreadable">>;
interface TranscriptLine {
  level?: AnnotationLevel;
  line: string;
}
interface OutcomeRow {
  key: string;
  status: string;
  detail: string[];
}
/** What one report renders; `target` is the owner/name slug, unredacted: this document is private. */
interface ReportInput {
  target: string;
  adminRepo: string;
  runUrl: string;
  mode: string;
  result: string;
  timestamp: string;
  outcomes: OutcomeRow[];
  transcript: TranscriptLine[];
}
/** The whole report, whatever its length. */
export declare function composeReport(input: ReportInput): string;
export { type AnnotationLevel, type ApiError, type ApiErrorKind, type ApplyOptions, type ApplyReport, type ArtifactUploader, type CentralTarget, type CheckOptions, type CheckReport, type ClientAnswer, type CollectedLine, type ConfigEnv, DEFAULT_API_VERSION, DEFAULT_DISCOVERY_FILTERS, type DenialPolicy, type DiscoveryFilters, type EndpointDecl, type ExcludePattern, type FinishedRender, type FinishedSnapshot, GitHubApi, type GitHubApiOptions, type GitHubClient, type GraphqlOp, type GraphqlOpDecl, type InputReader, type Io, type Layer, type Layering, type ListOptions, type MaskPair, type MergeOptions, type MergeReport, type MultiConfig, type OnMissingPermission, type OutputName, PAGE_SIZE, type PlainTyped, type PlanContext, type PrivateReportChannel, type Problem, RUN_RESULTS, type RemoteTarget, type RemovalNotice, type RenderConfig, type RepoRef, type ReportInput, type RequestMark, type Route, type RunCapabilities, type RunConfig, type RunDeps, type RunEnd, type RunOutcome, SECTIONS, SECTION_KEYS, type SectionFailure, type SectionInput, type SectionKey, type SectionModule, type SectionOutcome, type SectionPlan, SectionSelection, type SectionSnapshot, type SectionSnapshotOutcome, SettingsFile, type SettingsFileRole, type SingleConfig, type SingleOutcome, type SnapshotConfig, type SnapshotContext, type SnapshotOptions, type SnapshotReport, type TaggedEndpoint, type Target, type TargetOutcome, UNDECLARED_POLICY_SECTIONS, type UndeclaredPolicySection, type ValidateOptions, type ValidateReport, type ValidatedBrand, type ValidatedInput, type ValidatedSettings, allEndpoints, allGraphqlOps, classifyApiError, collectingIo, compileExcludePattern, concludeRender, concludeRun, concludeSnapshot, dedupeTargets, deliverArtifactReport, describeProblem, describeRemoval, discoverRepos, encryptReport, endpointMethod, endpointPath, failRun, isPermissionError, isRateLimitError, maskRegistry, openReportChannel, parseConfig, parseRecipient, parseRepoSlug, planContext, prefixedIo, readLayerFiles, redactRanges, runMulti, runRender, runSingle, runSnapshot, sectionGrant, sectionModule, silentIo, snapshotContext, worstOf };