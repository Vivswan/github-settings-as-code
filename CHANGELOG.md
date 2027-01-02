# Changelog

## [4.0.0](https://github.com/Vivswan/github-settings-as-code/compare/source-v3.2.0...source-v4.0.0) (2027-01-02)


### ⚠ BREAKING CHANGES

* five settings-file mistakes v3 parsed and noted or warned about now fail validation, naming the key and the fix:
    - a declared key GitHub only reports and no write takes (an entry's id, node_id, url, timestamps, and the other keys each section's coverage lists, or a variable's created_at or updated_at); remove it from the settings file
    - repository.private beside a repository.visibility that means the other value; remove one of the two keys
    - repository.security_and_analysis: null; remove the key, or write a mapping of its fields
    - a single document's top-level _layering outside replace, shallow, and deep, as a layer's already did; write one of the values, or remove the key
    - a _remove key on an entry of a list that is not keyed (a ruleset's bypass_actors), whatever its value; remove the key
* **report:** a private report sealed to an age1tag1 or age1tagpq1 recipient needs age-plugin-se 0.3.0 or age-plugin-yubikey 0.6.0 or later to decrypt, and a YubiKey identity file written before 0.6.0 regenerated; see docs/operate/private-repositories.md.

### Features

* refuse at parse what v3 noted, retiring the COMPAT(v4) paths ([1261cf2](https://github.com/Vivswan/github-settings-as-code/commit/1261cf2584316d0cefd5815e196dae5d73b60f3f))
* **report:** seal tagged recipients with age 1.4's v2 stanzas ([a828955](https://github.com/Vivswan/github-settings-as-code/commit/a828955ff2e505e6d5081c000b5472b3b3b3aa57))

## [3.2.0](https://github.com/Vivswan/github-settings-as-code/compare/source-v3.1.0...source-v3.2.0) (2026-12-08)


### Features

* **labels:** archive and unarchive labels with the archived key ([#689](https://github.com/Vivswan/github-settings-as-code/issues/689)) ([fc3998f](https://github.com/Vivswan/github-settings-as-code/commit/fc3998fb620603a684a0a5feb3a1a8575971bf6d))


### Bug Fixes

* **labels:** register archived_at and archived_by as reported keys on @octokit/openapi-types 30 ([#687](https://github.com/Vivswan/github-settings-as-code/issues/687)) ([60f29f2](https://github.com/Vivswan/github-settings-as-code/commit/60f29f2d6abac6314ddb7cd1f630df86589b32aa))

## [3.1.0](https://github.com/Vivswan/github-settings-as-code/compare/source-v3.0.1...source-v3.1.0) (2026-12-04)


### Features

* **release:** publish the npm package through the platform's npm module ([#645](https://github.com/Vivswan/github-settings-as-code/issues/645)) ([21e75be](https://github.com/Vivswan/github-settings-as-code/commit/21e75be6071cb863e1de00a9f797d7df3f9d0514))


### Bug Fixes

* **ci:** probe @octokit/openapi-webhooks in the nightly dependency check ([#653](https://github.com/Vivswan/github-settings-as-code/issues/653)) ([cb5d64c](https://github.com/Vivswan/github-settings-as-code/commit/cb5d64c431ec92c932caba979fa15ca51b3d2ad9))
* **discovery:** redact a private repository's name when the exclude pattern that names it is echoed ([#634](https://github.com/Vivswan/github-settings-as-code/issues/634)) ([107f418](https://github.com/Vivswan/github-settings-as-code/commit/107f41808125353f9a4050d2f05662dde80a4186))
* refuse dot-segment names, report every YAML error, and pair list items by value ([#629](https://github.com/Vivswan/github-settings-as-code/issues/629)) ([573e111](https://github.com/Vivswan/github-settings-as-code/commit/573e111833d0ca37ed21530f204eb5ed9c6bc102))
* **report:** render free text in summary and report tables literally ([#630](https://github.com/Vivswan/github-settings-as-code/issues/630)) ([28e46ad](https://github.com/Vivswan/github-settings-as-code/commit/28e46adee852bfa738452e18e8843c6c599920ef))
* **scripts:** read Markdown and TypeScript with their parsers in the doc and gap generators ([#626](https://github.com/Vivswan/github-settings-as-code/issues/626)) ([eb9b2a2](https://github.com/Vivswan/github-settings-as-code/commit/eb9b2a2b38d89f6d85cb7254e9709aab062ce037))
* **secret_scanning_custom_patterns:** let GitHub judge a custom pattern's dialect ([#649](https://github.com/Vivswan/github-settings-as-code/issues/649)) ([7d85587](https://github.com/Vivswan/github-settings-as-code/commit/7d85587ac596ad8b2887e0de1765a59c7e991fea))
* **sections:** generate the webhook event list and decode deploy keys strictly ([#624](https://github.com/Vivswan/github-settings-as-code/issues/624)) ([ab31661](https://github.com/Vivswan/github-settings-as-code/commit/ab31661939431053ef3b8ca24c9eda2472eb0b28))

## [3.0.1](https://github.com/Vivswan/github-settings-as-code/compare/source-v3.0.0...source-v3.0.1) (2026-11-13)


### Bug Fixes

* **action:** keep settings text from issuing workflow commands, and open --summary before the run ([#591](https://github.com/Vivswan/github-settings-as-code/issues/591)) ([acb5ba4](https://github.com/Vivswan/github-settings-as-code/commit/acb5ba40b2333c666f70e92c6a9b1ebe31180d1d))
* **branches:** refuse a non-boolean control at parse, and let a null "off" converge ([#599](https://github.com/Vivswan/github-settings-as-code/issues/599)) ([346b640](https://github.com/Vivswan/github-settings-as-code/commit/346b640adb545ad5e2024dc63eca1cb3e43c6bce))
* **ci:** keep a graduation green, and trigger Auto Fix on every generator input ([#602](https://github.com/Vivswan/github-settings-as-code/issues/602)) ([57a85b3](https://github.com/Vivswan/github-settings-as-code/commit/57a85b3669510a84e0a6047f24ca33a942381412))
* **deps:** ship undici without its open advisories in the action bundle ([#593](https://github.com/Vivswan/github-settings-as-code/issues/593)) ([fc05599](https://github.com/Vivswan/github-settings-as-code/commit/fc05599feac0015d3ce122fb6cdfca36f565e5bd))
* **engine:** keep a lower layer's rename when a higher layer adds to the label by its new name ([#597](https://github.com/Vivswan/github-settings-as-code/issues/597)) ([d3b5eca](https://github.com/Vivswan/github-settings-as-code/commit/d3b5ecae489aed767ab9856fe925a35a63cbbf14))
* **engine:** name a notice's section once, and report what a refused entry left unattempted ([#592](https://github.com/Vivswan/github-settings-as-code/issues/592)) ([ee702cd](https://github.com/Vivswan/github-settings-as-code/commit/ee702cdc7a15625d2727be0da7d1219e8698e4ec))
* **engine:** warn of a _layering or _remove that nothing reads ([#605](https://github.com/Vivswan/github-settings-as-code/issues/605)) ([bc81ce2](https://github.com/Vivswan/github-settings-as-code/commit/bc81ce2f0b3fa618bc515be3994fa5a3f95c3f02))
* **environments:** name a key GitHub only reports or does not echo on an entry or a nested entry ([#604](https://github.com/Vivswan/github-settings-as-code/issues/604)) ([a1ede06](https://github.com/Vivswan/github-settings-as-code/commit/a1ede066723a357b0f927af523398990c3a1db3c))
* **github:** hide every request of a redacted target, and read an empty repository as unproven ([#589](https://github.com/Vivswan/github-settings-as-code/issues/589)) ([924cafe](https://github.com/Vivswan/github-settings-as-code/commit/924cafe88c19a403ae23ffe8c805dba23ace44ce))
* **lint:** close three gates that passed what they exist to refuse ([#600](https://github.com/Vivswan/github-settings-as-code/issues/600)) ([347410e](https://github.com/Vivswan/github-settings-as-code/commit/347410e8491c3bbf1c07d99d8a041dd7b6bf641e))
* **release:** find the last release by a marker tag on main ([#620](https://github.com/Vivswan/github-settings-as-code/issues/620)) ([befb746](https://github.com/Vivswan/github-settings-as-code/commit/befb7464cf890e26ff44654ef674d10332221de8))
* **release:** let two prunes of the same build tags both succeed ([#594](https://github.com/Vivswan/github-settings-as-code/issues/594)) ([4a7d4c6](https://github.com/Vivswan/github-settings-as-code/commit/4a7d4c6698e3387acd19561d659f0ed9b8fdcac2))
* **release:** search the whole cycle for changelog commits, and restore the lines 3.0.0 lost ([#596](https://github.com/Vivswan/github-settings-as-code/issues/596)) ([6256d8b](https://github.com/Vivswan/github-settings-as-code/commit/6256d8ba115b2605fac2eedc53edcc631da18ca0))
* **report:** keep a clean check clean under the issue channel, and deliver a long report ([#598](https://github.com/Vivswan/github-settings-as-code/issues/598)) ([9f31e5c](https://github.com/Vivswan/github-settings-as-code/commit/9f31e5c27b75733216bf3af8b763f63b2bb60727))
* **repository:** name a contradictory private/visibility pair and a null security_and_analysis in a check-time note ([#603](https://github.com/Vivswan/github-settings-as-code/issues/603)) ([94e895d](https://github.com/Vivswan/github-settings-as-code/commit/94e895db852d37f0081428163f9ec183785ed56d))
* **rulesets:** refuse a repeated bypass actor at parse instead of crashing the plan ([#586](https://github.com/Vivswan/github-settings-as-code/issues/586)) ([faf72da](https://github.com/Vivswan/github-settings-as-code/commit/faf72dab7cd62b6c1142ace157076017c7313aed))
* say "re-run" in advice that the CLI prints too ([#607](https://github.com/Vivswan/github-settings-as-code/issues/607)) ([48f9266](https://github.com/Vivswan/github-settings-as-code/commit/48f92665ae6a2e01a7ad9d87efc91d891d268bb6))
* **sections:** name a key GitHub only reports on a list entry ([#612](https://github.com/Vivswan/github-settings-as-code/issues/612)) ([08b057b](https://github.com/Vivswan/github-settings-as-code/commit/08b057b5f858262cc43446a8f1946a25819d8af0))
* **sections:** never plan the owner, hedge a concealed team 404, and advise the grant the writes need ([#588](https://github.com/Vivswan/github-settings-as-code/issues/588)) ([8dd68e1](https://github.com/Vivswan/github-settings-as-code/commit/8dd68e13e3a1e9ed6a1f1fb8a0a7a695263a509d))
* **sections:** send no empty Pages create, and keep the readable interaction limit in a snapshot ([#595](https://github.com/Vivswan/github-settings-as-code/issues/595)) ([7338300](https://github.com/Vivswan/github-settings-as-code/commit/7338300573c8ad3bacd8fd0ca200332113344862))
* **snapshot:** carry a hidden failure's HTTP status, and say "nothing exists" only when it is true ([#609](https://github.com/Vivswan/github-settings-as-code/issues/609)) ([4adb938](https://github.com/Vivswan/github-settings-as-code/commit/4adb9386d1274626da08c34d6a5c581a94e1e1e1))

## [3.0.0](https://github.com/Vivswan/github-settings-as-code/compare/v2.0.0...v3.0.0) (2026-11-11)


### ⚠ BREAKING CHANGES

* **pages:** `pages: {}` fails validation instead of running with a note; declare at least one field, declare `pages: null` to disable the site, or remove the section.
* **discovery:** the library's `CentralTarget` and `RemoteTarget` carry `repo: RepoRef` instead of `slug: string` (read `target.repo.slug`), and `parseReposInput` returns `{ repos: RepoRef[], discover }` instead of `{ slugs: string[], discover }`.
* **discovery:** In an exclude pattern, "?" now matches one character, "[abc]" and "[!abc]" are classes, and a leading "!" negates the pattern; each matched nothing before, so a pattern that relied on one of them matching literally is deleted and one that meant a glob is rewritten in that grammar. A leading "./" (drop it), a run of stars (write one "*"), surrounding whitespace from a library caller (trim it), a "." or ".." side, a second "/", a doubled "!", and any regex token ("(a)+", "\d", "{a..b}", quotes) fail the run naming the fix. Library callers supply exclude as ExcludePattern values from compileExcludePattern instead of strings.
* **github:** `GitHubClient` has a third member, `tryList(path, {perPage, until})`, resolving to a `ClientAnswer<unknown[]>` of page bodies; a client or test double implementing the port no longer compiles until it adds one. Fix: answer the pages the double's `tryRequest` route table would (`per_page=N&page=K` from 1, until a page is short) and return their bodies as `{ data: [...] }`. Section 60 of docs/upgrading/v2-to-v3.md.
* **sections:** `SettingsFile` from the library now parses section contents as the action does: undeclared keys inside a section survive the parse, and a key a section rule refuses (for example `actions.selected_actions_url`) fails it with the key named, where both were stripped silently before. Remove or move the refused keys; nothing else changes.
* **release:** publish next from the release-PR hook and drop the post-green verdict
* **github:** GitHubClient.tryRequest() and tryGraphql() resolve to ClientAnswer, whose third arm is `{ failed }`, and ArtifactUploader.upload() resolves to `{ uploaded: true } | { failed }`. docs/upgrading/v2-to-v3.md section 58 names the fix.
* **engine:** CheckOptions and ApplyOptions lose secretSource; pass it to validateSettings. A literal secret value in a section the sections input excludes now fails validation with exit 1 and zero requests.
* **sections:** SectionModule.plan() and snapshot() resolve to Result<..., SectionFailure> instead of the plan or snapshot; docs/upgrading/v2-to-v3.md section 56 names the fix.
* **engine:** a higher layer's null no longer deletes a lower key; it is written as the value, and a null a key does not admit fails validation naming the legal values. Drop a keyed entry with `_remove: true`, or clear a list with `_layering: replace`.
* **library:** `SectionModule.plan()` no longer accepts a raw section value. Pass the section off a validated document: `validateSettings(doc)` (or `mergeSettings`, or `snapshotRepository`) returns `settings`, and `settings.labels` is the `ValidatedInput<"labels">` that `labels.plan()` takes.
* **engine:** the problem codes settings-unknown-directives and settings-unknown-sections are deleted; settings-malformed-sections carries their lines in its issues. A switch on Problem.code naming either code stops compiling; drop the case.
* **engine:** a settings file whose excluded sections carry a declaration the file-only checks refuse (duplicates, malformed lists, an unreadable deploy key) now fails before any write, naming the path; fix the declaration. A custom list module built with the library implements the `validate` hook.
* **repository:** a repository section declaring a GET-only key (has_downloads, has_pages, custom_properties, ids, urls, counts), an unknown security_and_analysis sub-key, a commit message without its title or in an illegal squash pair, a malformed topic, or a PATCH toggle as null or a quoted boolean (has_wiki: "true", has_wiki: with no value) now fails to parse; the error names the key and the fix.
* **branches:** a branches entry whose protection.restrictions mapping omits users or teams no longer parses; declare both lists ([] when none), or restrictions: null to lift the push restriction.
* **rulesets:** a rulesets entry fails at parse, before any request, when its enforcement is not active, evaluate, or disabled; when a bypass actor breaks the spec's actor_id or bypass_mode rules; when ref_name carries "~" outside ~ALL or ~DEFAULT_BRANCH or a character git refuses in a ref name ("^", ":", "\", space, "..", "@{", control characters); or when a known rule type carries parameters the spec rejects. The message names the entry, key, and accepted values. An unknown rule type still passes through.
* **deploy-keys:** a `deploy_keys[].key` that is not one line of `<algorithm> <base64> [comment]` with the algorithm one of ssh-ed25519, ssh-rsa, ecdsa-sha2-nistp256, ecdsa-sha2-nistp384, ecdsa-sha2-nistp521, sk-ssh-ed25519@openssh.com, sk-ecdsa-sha2-nistp256@openssh.com now fails the settings-file parse (a DSA key is refused naming the date GitHub dropped DSA), and a pasted private key is refused there without the material being echoed; declare the contents of the .pub file.
* **engine:** a higher layer's environments, branches, or workflows no longer replaces the lower list under the default layering: deep; write _layering: replace on the section's wrapper, or layering: replace on the run, to keep the old outcome.
* **secret-scanning:** a secret_scanning_custom_patterns entry whose pattern, start_delimiter, end_delimiter, must_match, or must_not_match value fails the syntax check now fails the run at parse with exit 1, naming the field; previously it reached GitHub's bulk create.
* **rulesets:** the parsed SettingsFile ruleset entry (the one sectionModule("rulesets").plan takes) requires target and enforcement, so a typed literal without them fails to compile. Parse the document through validateSettings, or declare both keys.
* **branches:** a required_status_checks.checks item with a key other than context or app_id is refused; remove the key.
* **branches:** a settings file declaring required_status_checks without strict or without contexts/checks, a required_approving_review_count outside 0-6, a scalar where those two mappings go, a GET-only protection key (name, enabled, enforcement_level, url, *_url at any depth), or an actor object where restrictions, dismissal_restrictions, or bypass_pull_request_allowances take login/slug strings now fails to parse before any request; the error names the key and the fix.
* **check-suite-preferences:** check_suite_preferences.auto_trigger_checks[].app_id must be a positive integer and may appear once; a settings file carrying 0, a fraction, or a repeated app_id now fails at parse with a message naming the entries and the fix.
* **setup:** a settings file declaring schedule, updated_at, a language in the GET's spelling (javascript, typescript, rust), or a string runner_label without runner_type: labeled now fails to parse with a message naming the fix.
* **actions:** a settings file that declares selected_actions_url, artifact_and_log_retention.maximum_allowed_days, oidc_customization_sub.sub_claim_prefix, a selected_actions key outside the three documented ones, a mistyped selected_actions value (github_owned_allowed: "true", patterns_allowed: "docker/*"; main's record of unknown values accepted them), sha_pinning_required as a string ("true"; main passed it through as an undeclared key), an approval_policy outside GitHub's three, a malformed or repeated OIDC claim key, include_claim_keys beside use_default: true, or a fractional or non-positive retention or cache limit now fails to parse before any request; the error names the key and the fix.
* **sections:** a settings file that omits a live field of a declared ruleset or environment now fails apply instead of writing over it; declare the field to keep the value, or declare it empty (`bypass_actors: []`, `reviewers: []`, `deployment_branch_policy: null`) to remove it on purpose
* **engine:** `_layering: merge` and `layering: merge` no longer exist and fail as unknown values (the set is `replace`, `shallow`, `deep`). `mode: merge` is `mode: render`, `merged-file` is `rendered-file`, the CLI subcommand `merge` is `render`, the result word `merged` is `rendered`, and the problem codes `input-merge-only`, `input-rejected-in-merge`, `input-merged-file-missing`, `merged-file-is-layer`, and `merged-file-unwritable` carry the render spelling. Every list section now unions by its key under the default, where only labels and rulesets did.
* **secrets:** a settings file whose secret or variable name has a hyphen, a space, a leading digit, or a GITHUB_ prefix in any case, or whose variable value is over 49152 bytes of UTF-8, now fails to parse before any request instead of reaching GitHub. Rename the entry to ASCII letters, digits, and underscores, or shorten the value; the problem line names the entry's path.
* **sections:** `collaborators[].permission` and `teams[].permission` refuse "read", "write", mis-cased standard permissions, empty values, and whitespace at either end; declare "pull", "push", or the lowercase form. `teams[].name` refuses anything outside `[A-Za-z0-9._-]` and a value with no letter or digit; declare the team's slug.
* **webhooks:** a settings file whose webhook names an event GitHub does not deliver to repository webhooks, a content_type other than "json" or "form", an insecure_ssl other than "0", "1", 0, or 1, or a url that is not an absolute URL now fails to parse with exit 1 instead of failing at apply time.
* **interaction-limits:** interaction_limits accepts only limit, expiry, pull_request_creation_cap, and pull_request_creation_bypass; limit and expiry must be GitHub's enum values and max_open_pull_requests a whole number from 1 to 1000. A settings file carrying anything else now fails at parse with a message naming the key and the rule.
* **pages:** a pages declaration carrying url, html_url, status, custom_404, protected_domain_state, pending_domain_unverified_at, or https_certificate fails validation before any request; remove the key. pages.source.path accepts only / or /docs; any other path fails validation before any request.
* **milestones:** `due_on` takes a calendar day `YYYY-MM-DD` (or a UTC timestamp `YYYY-MM-DDTHH:MM:SSZ`, read for its day); `due_on: null` and offset timestamps such as `2026-01-15T00:00:00+02:00` are refused with an error naming the day form. A snapshot emits a due date as `YYYY-MM-DDT12:00:00Z`.
* **labels:** labels[].color must be six hex digits with the leading "#" optional, and labels[].description is capped at 100 characters; a settings file carrying either now fails at parse with a message naming the entry and the rule.
* **engine:** a higher `pages: null` now means "site off". A repository that used `pages: null` over a fleet Pages block to opt out of the fleet's declaration has its live Pages site deleted on the next apply, and `interaction_limits: null` over a fleet limit clears the live limit the same way. The way to opt out of a fleet Pages block without disabling the site no longer exists.
* **environments:** environment declarations that parsed before are refused at parse time: wait_timer outside 0..43200 or not an integer, more than six reviewers, deployment_branch_policy with both flags true or both false, prevent_self_review without reviewers, and a deployment_branch_policies type outside branch and tag; the exported DeploymentBranchPolicyConfig.type narrows to "branch" | "tag". A fractional wait_timer (2.5): write a whole number of minutes. prevent_self_review: true without reviewers: declare a reviewer, or write prevent_self_review: false. deployment_branch_policy with both flags false: write deployment_branch_policy: null. deployment_branch_policies[].type outside branch | tag (wildcard): write branch or tag.
* **sections:** a GET or GraphQL body off GitHub's documented shape now fails the section with `returned a body outside the documented shape` naming the endpoint and field, where before it flowed into the comparison or a section's own message; a reading section without snapshot() no longer compiles; the teams and custom_properties owner probe runs ahead of their own validation.
* **sections:** teams, workflows, the environment listing and its pins, the protected-branch listing, the GraphQL protection rules, and the protection-rule Apps now fail plan and snapshot when GitHub holds two items under one identity, naming both; before, one was picked silently. The protection-rule Apps list is read at plan for an existing environment and after the PUT for one the run creates.
* **sections:** the teams, collaborators, and inherited interaction-limit snapshot notes read `<label>: left out of the snapshot - <reason>`; the interaction_limits.expiry and repository toggle notes use the cannot-verify template; a personal account under teams or custom_properties reads one note (docs/upgrading/v2-to-v3.md section 13).
* **library:** the merged file is the fold in the layers' key order, so a merged file committed under v2 reorders once. A top-level null on a section nothing below declares drops without a notice (pages and interaction_limits keep it), where v2 refused the merge.
* **flows:** `parseConfig(read, env, capabilities)` owns the `private-report: artifact` refusal (`input-artifact-unsupported`); `artifact-uploader-missing` and the flows' uploader check are gone. `executeRun` returns `RunEnd { exitCode, fatal? }` and `RunDeps` has no `describe`; `failRun(io, problem)` takes no wording hook. `validateSettingsDoc` and `validateSettings` take a `SectionSelection` where they took a `ReadonlySet<SectionKey>`. `parseSnapshotFileConfig(read, env, "settings-file")` reads the destination itself; `SettingsFileRole` gains `central-file`. The action and the command line print one wording per problem; remedies name the input and its flag and say "re-run" without "the workflow".
* **release:** the build branch gets nothing new and is deleted once every consumer has repinned; packaged commits live under build/<position>.<sha7> tags, the ten newest kept, so a sha pinned from one lives until ten newer commits are packaged. A rerun of an older release's retag-major leaves a newer release's major in place instead of failing; the verify subcommand is gone.
* **sections:** check mode no longer reads a secret family's sealing key (a malformed key fails the first PUT at apply); the environment secret and variable lines use the engines' wording (docs/upgrading/v2-to-v3.md sections 19-20).
* **settings:** an unknown underscore key at the document root fails validation naming `_layering` and `_undeclared`, where v2 dropped it as a private note; move notes into YAML comments. `teams` takes the `{_undeclared, entries}` wrapper (default `keep`): every run lists the repository's teams (repository Administration read) and notes undeclared direct grants, `_undeclared: delete` revokes them, and snapshots write the wrapper form. The retry-timing knob is read from `GSAC_RETRY_BASE_MS`; `RETRY_BASE_MS` is ignored.
* **sections:** two live items under one identity fail every list section, in plan and snapshot; the webhook snapshot placeholder is $SECRET_WEBHOOK_<id>; webhooks manage web hooks only and never write `name`; a ruleset without source_type is repository-owned, a repeated rule type a settings-file error; one wording per concept in drift lines and notes (docs/upgrading/v2-to-v3.md sections 11-15).
* **library:** the npm library's entry exports the 118 documented names; 88 of its v2 names leave it: 83 move to the `./internal` subpath with no semver promise and 5 are renamed below. `GithubApi`, `GithubApiOptions`, `GithubClient` are `GitHubApi`, `GitHubApiOptions`, `GitHubClient`; `MissingPermissionPolicy` is `OnMissingPermission`. `checkRepository` and `applyRepository` take `(client, repo, settings, options?)`; `RepoRunReport` is `CheckReport` and `ApplyReport`; `SnapshotLibraryOptions` is `SnapshotOptions`. `validateSettings` returns `{ settings, log }` and takes `sections` as a `SectionSelection`; `mergeSettings(layers, options?)` replaces the public `foldLayers`.
* **flows:** one redaction seal for every target kind ([#204](https://github.com/Vivswan/github-settings-as-code/issues/204))
* **flows:** one run outcome model for every mode ([#201](https://github.com/Vivswan/github-settings-as-code/issues/201))
* **upgrading:** two more v3 breaks. (1) A settings-file path may no longer contain a comma or a newline in any mode (they are the list separators mode: merge splits on); apply and check reject such a path with an input error naming the rule; rename the file. (2) defaults-file is no longer merged under every multi-repo target: it is applied whole to a target that has no settings file of its own (previously skipped), and a target's own file is applied as written; build layered documents with mode: merge and apply its output; run mode: check first, since with repos: "*" every discovered repository without a settings file now receives the defaults.
* the knobbed list wrapper's policy key is `_undeclared`; a settings file still writing `undeclared` fails validation with an error naming the new key.

### Features

* **actions:** refuse at parse the actions fields that could never converge ([f68d78b](https://github.com/Vivswan/github-settings-as-code/commit/f68d78bf4a26e916499b1bf5d1b6472f6814679a))
* add mode: merge with a layered settings-file ([#104](https://github.com/Vivswan/github-settings-as-code/issues/104)) ([d50e70b](https://github.com/Vivswan/github-settings-as-code/commit/d50e70bd51ddf620d023c8c9daf8f94dc269b4b3))
* add the plan-returning section contract and migrate the workflows section ([8a65765](https://github.com/Vivswan/github-settings-as-code/commit/8a65765e276540e75aae83992b3383ea8e4002ef))
* **branches:** refuse protection shapes the settings file alone shows wrong ([990c51a](https://github.com/Vivswan/github-settings-as-code/commit/990c51aade3720d9d952b0b0a6e2d8bbc97a0f7e))
* **check-suite-preferences:** refuse app_ids GitHub rejects or collapses when the file is parsed ([5b3c8e9](https://github.com/Vivswan/github-settings-as-code/commit/5b3c8e9475f3a1a1cc61fc2b1d987d546197b1f9))
* **ci:** gate kept backward-compatibility code behind COMPAT markers ([#173](https://github.com/Vivswan/github-settings-as-code/issues/173)) ([bf9f482](https://github.com/Vivswan/github-settings-as-code/commit/bf9f482a7ce55911918d81208cf7c88922e67220))
* **ci:** never-throw gate with a shrinking ratchet in lint:arch ([8fcc505](https://github.com/Vivswan/github-settings-as-code/commit/8fcc5055cfaed5a67bfd630bd4e7a5ef8b1a05a4))
* **cli:** github-settings-as-code and gsac commands over the library ([#152](https://github.com/Vivswan/github-settings-as-code/issues/152)) ([364a9c6](https://github.com/Vivswan/github-settings-as-code/commit/364a9c62988a60a6e6af0e434c364aed37be41bc))
* **cli:** gsac init writes the live settings to .github/settings.yml and prints its PAT grant ([#178](https://github.com/Vivswan/github-settings-as-code/issues/178)) ([3fad2b2](https://github.com/Vivswan/github-settings-as-code/commit/3fad2b25706a3d4fc82a1012c2068053bff8c243))
* **cli:** under GitHub Actions the CLI emits the action's workflow commands ([#223](https://github.com/Vivswan/github-settings-as-code/issues/223)) ([de75a22](https://github.com/Vivswan/github-settings-as-code/commit/de75a22ac3bff374c509523391c5be3c6cd3e006))
* **contract:** extend the plan contract for every migrating section ([9ae375c](https://github.com/Vivswan/github-settings-as-code/commit/9ae375cc6027d9d7eac970eb808d14a588bac80f))
* **deploy-keys:** refuse anything but a public SSH key at parse ([473aa1a](https://github.com/Vivswan/github-settings-as-code/commit/473aa1a9d103f9a0fd3294c905612fc97c261ff5))
* derive list sections from a declarative factory, piloted on labels ([71859b5](https://github.com/Vivswan/github-settings-as-code/commit/71859b571bc4c334d4e6796b5424b27f361fb8df))
* **discovery:** match exclude patterns with picomatch under an owned glob grammar ([836f6cb](https://github.com/Vivswan/github-settings-as-code/commit/836f6cb210af5d41be5d160a122d5d417037881f))
* **engine:** a higher layer's null wins and means empty on GitHub, and _remove drops a keyed entry ([2ae92c5](https://github.com/Vivswan/github-settings-as-code/commit/2ae92c5f802ebed687ab4c149375fd7d908c15d7))
* **engine:** a higher-layer null keeps its value on pages and interaction_limits ([6154cc5](https://github.com/Vivswan/github-settings-as-code/commit/6154cc5e03cfbdd58f4d378edc5c0a1ab88cdc8d))
* **engine:** layer environments, branches, and workflows by key through a {_layering, entries} wrapper ([9e52313](https://github.com/Vivswan/github-settings-as-code/commit/9e5231388207222cc72a095bc53a0ae43f044fb7))
* **engine:** layer every list section by key with replace, shallow, and deep ([8133147](https://github.com/Vivswan/github-settings-as-code/commit/81331479f4a2a5c597c1569ac525bc6ba66beecd))
* **engine:** report every parse error of a section in one run ([db7ebec](https://github.com/Vivswan/github-settings-as-code/commit/db7ebec9e5ce45e49c271d6656e4b3fe8df0622f))
* **engine:** resolve the undeclared policy once from a file-wide _undeclared and the undeclared input ([a9dcf68](https://github.com/Vivswan/github-settings-as-code/commit/a9dcf68da10889463927158e972dceb14a7390dd))
* **engine:** run every file-only check before the first write ([1bbe9b2](https://github.com/Vivswan/github-settings-as-code/commit/1bbe9b2db19be6ec7134b926975c35709e9731fd))
* **environments:** declared-off protection converges, and the schema refuses what GitHub never accepts ([aa43d3e](https://github.com/Vivswan/github-settings-as-code/commit/aa43d3eb3c31ec3dc4028fae4fbe1ae9e0945782))
* generate action.yml, the inputs table, and the policy and permissions references from declarations ([d062cf1](https://github.com/Vivswan/github-settings-as-code/commit/d062cf1b6bd4f2767986477c383f2bed1a201341))
* generate COVERAGE.md from section declarations ([51068cd](https://github.com/Vivswan/github-settings-as-code/commit/51068cdd765667b1190cb99625cd7ab6f656df7f))
* generate the README sections table, outputs, and PAT form from section declarations ([83f3c84](https://github.com/Vivswan/github-settings-as-code/commit/83f3c84ede257c66e2d5ca0cb46f9b3ebfee20e3))
* **github:** paginate through @octokit/plugin-paginate-rest instead of a hand-rolled Link walk ([1b3b744](https://github.com/Vivswan/github-settings-as-code/commit/1b3b74489b062dd229edfc3078c9fa717b7fecbc))
* **interaction-limits:** refuse limits, expiries, caps, and keys GitHub rejects when the file is parsed ([1e9a806](https://github.com/Vivswan/github-settings-as-code/commit/1e9a8060ad031657261eca5904f8e0c8a1ff4d26))
* **labels:** refuse colors and descriptions GitHub rejects when the file is parsed ([10242f4](https://github.com/Vivswan/github-settings-as-code/commit/10242f4a0ca0ccbab538d0bc2a0fb4e63fc727a9))
* **library:** export classifyApiError and ApiErrorKind from the library ([#452](https://github.com/Vivswan/github-settings-as-code/issues/452)) ([893cf34](https://github.com/Vivswan/github-settings-as-code/commit/893cf34d2a22df714e5c104c48c0ab3ecdee7f85))
* **library:** export the section contexts so a consumer can call a section module directly ([#191](https://github.com/Vivswan/github-settings-as-code/issues/191)) ([ed6143a](https://github.com/Vivswan/github-settings-as-code/commit/ed6143ab0772866a4eb6d74526b759a294759d92))
* **library:** package @vivswan/github-settings-as-code ([#142](https://github.com/Vivswan/github-settings-as-code/issues/142)) ([cbeb56f](https://github.com/Vivswan/github-settings-as-code/commit/cbeb56f7406e201a1363d3b8023f509fe00aa1c9))
* **library:** plan() takes only the input validation minted ([ce31e10](https://github.com/Vivswan/github-settings-as-code/commit/ce31e1025125f1bd42a1885d6942d0ceb9439ce1))
* **pages:** refuse an empty pages mapping when the file is parsed ([9071aa0](https://github.com/Vivswan/github-settings-as-code/commit/9071aa0303562c138c8ca4a05e89b7dc4c390e57))
* **pages:** refuse the site fields only the GET reports and a source path Pages cannot publish from ([3f17468](https://github.com/Vivswan/github-settings-as-code/commit/3f17468f150e29d56d82e58a0b6b5ae5c5bffff3))
* publish packaged commits on a build branch, with latest and the version tags on it ([#122](https://github.com/Vivswan/github-settings-as-code/issues/122)) ([db45c7d](https://github.com/Vivswan/github-settings-as-code/commit/db45c7d9f297b68a10a39c8f24a4d65a5fffe99b))
* **release:** carry the library build on the packaged branch and publish to npm ([#150](https://github.com/Vivswan/github-settings-as-code/issues/150)) ([8eb5897](https://github.com/Vivswan/github-settings-as-code/commit/8eb589726fd142f811b74717229ae1925a68a525))
* **release:** publish next from the release-PR hook and drop the post-green verdict ([006e276](https://github.com/Vivswan/github-settings-as-code/commit/006e276774996e4b38ac951af953ecd10eaee993))
* **render:** the snapshot and the merged file render one canonical order, and the snapshot carries no timestamp ([#237](https://github.com/Vivswan/github-settings-as-code/issues/237)) ([9d16e15](https://github.com/Vivswan/github-settings-as-code/commit/9d16e15352064f52c8f38c3aa93aa6cec9d23e52))
* **report:** a delivered report issue is announced in the log ([#235](https://github.com/Vivswan/github-settings-as-code/issues/235)) ([7e85572](https://github.com/Vivswan/github-settings-as-code/commit/7e8557291ea08607924bb7fdc5e7f2f665703af4))
* **repository:** refuse GET-only keys, illegal commit-message pairs, bad topics, and unknown security sub-keys at parse ([82429e1](https://github.com/Vivswan/github-settings-as-code/commit/82429e118ffc9568d8d38f495e4edcfd7bca214d))
* **rulesets:** refuse what the file alone shows wrong about a ruleset when it is parsed ([50959dd](https://github.com/Vivswan/github-settings-as-code/commit/50959ddca147cfbee9f72e953f4a06ec22393437))
* **schema:** a .describe() at a site counts as its description ([#527](https://github.com/Vivswan/github-settings-as-code/issues/527)) ([1c62104](https://github.com/Vivswan/github-settings-as-code/commit/1c62104a63ae060d7d5e0f59caab46d6acae26e8))
* **secret-scanning:** refuse patterns that cannot compile when the file is parsed ([3c81fa2](https://github.com/Vivswan/github-settings-as-code/commit/3c81fa241e34e3f6fc65a04c2a530ceb08b21dba))
* **secrets:** refuse secret and variable names GitHub rejects when the file is parsed ([6f93110](https://github.com/Vivswan/github-settings-as-code/commit/6f93110b4b1985c6472d6f6cbb87c0df879577ef))
* **sections:** add code_quality, code_coverage rules and triage_plus ([#526](https://github.com/Vivswan/github-settings-as-code/issues/526)) ([45e19e3](https://github.com/Vivswan/github-settings-as-code/commit/45e19e3fdad8d09c992fc560f738e373934de499))
* **sections:** refuse permissions and team names GitHub rejects when the file is parsed ([830d0a8](https://github.com/Vivswan/github-settings-as-code/commit/830d0a87534276f5aa8558aaf4430faf696fbf1b))
* **setup:** refuse known-wrong setup keys at parse and note unechoed keys ([562d6f0](https://github.com/Vivswan/github-settings-as-code/commit/562d6f08357a4029eaf503fcac6dad54b0214a53))
* **snapshot:** branches and environments read back ([#147](https://github.com/Vivswan/github-settings-as-code/issues/147)) ([5f03322](https://github.com/Vivswan/github-settings-as-code/commit/5f03322b08e2da054445692f48d7650364fb675b))
* **snapshot:** collaborators and teams read back ([#148](https://github.com/Vivswan/github-settings-as-code/issues/148)) ([3b4f753](https://github.com/Vivswan/github-settings-as-code/commit/3b4f75392db21a7eb1a87532decf2bd0c34cd1f9))
* **snapshot:** mode snapshot writes live settings to a file or a per-repo directory ([#146](https://github.com/Vivswan/github-settings-as-code/issues/146)) ([9233a14](https://github.com/Vivswan/github-settings-as-code/commit/9233a14949815e14c50936fa697200fc46938f00))
* **snapshot:** read back the GraphQL-only branch rules and environment pins ([#185](https://github.com/Vivswan/github-settings-as-code/issues/185)) ([63435fc](https://github.com/Vivswan/github-settings-as-code/commit/63435fcaa35ef601d3719282385a0a6f39927387))
* **snapshot:** repository, actions, and rulesets read back ([#143](https://github.com/Vivswan/github-settings-as-code/issues/143)) ([3d256b8](https://github.com/Vivswan/github-settings-as-code/commit/3d256b83c1231c5f5897c1dd35d735080a169951))
* **snapshot:** section snapshot contract, engine, round-trip harness, and the first sections ([#140](https://github.com/Vivswan/github-settings-as-code/issues/140)) ([f721bb1](https://github.com/Vivswan/github-settings-as-code/commit/f721bb19f35e6dfdda1159eed4c975b4a125425f))
* **webhooks:** derive the repository event vocabulary from GitHub's webhooks OpenAPI description ([a3ca9c8](https://github.com/Vivswan/github-settings-as-code/commit/a3ca9c8d324bed75fbc0ea755c4e7ea4e6d79bee))
* **webhooks:** refuse events, content types, insecure_ssl spellings, and urls GitHub would 422 ([4414231](https://github.com/Vivswan/github-settings-as-code/commit/44142310f431464e0dc05e1679f1d1a0afebaf18))


### Bug Fixes

* **action:** the YAML parser never prints a settings file's source lines as warnings ([#123](https://github.com/Vivswan/github-settings-as-code/issues/123)) ([54a50a0](https://github.com/Vivswan/github-settings-as-code/commit/54a50a074dfbd6ccee945f1b476e3f9f9fc06699))
* adopt zod 4.5's native root $ref emission and own-__proto__ rejection ([#67](https://github.com/Vivswan/github-settings-as-code/issues/67)) ([44dab3b](https://github.com/Vivswan/github-settings-as-code/commit/44dab3bccf1e5fca5546d48dda45756c1d7ae084))
* apply review fixes to the docs and tooling sweep ([73b6b4a](https://github.com/Vivswan/github-settings-as-code/commit/73b6b4a4f2cbc2f0f3263fee3478ea0eb2b6eab8))
* apply review fixes to the harness audit batch ([ceb9f46](https://github.com/Vivswan/github-settings-as-code/commit/ceb9f463d7e7bd24acf4bcb770eb6bee63a9219a))
* apply review fixes to the src-side audit batch ([b9de617](https://github.com/Vivswan/github-settings-as-code/commit/b9de617bdd0e9cb2444f2b544f8c5c3ae8c754bb))
* attest build provenance and attach the sigstore bundle to releases ([b5db672](https://github.com/Vivswan/github-settings-as-code/commit/b5db67242eabf3b2c380ba672bcd022c476ddfdf))
* **autolinks:** keep the live is_alphanumeric on a recreate and refuse what GitHub 422s ([#263](https://github.com/Vivswan/github-settings-as-code/issues/263)) ([2011455](https://github.com/Vivswan/github-settings-as-code/commit/2011455dc6d572353d6c7a60199e1b0d1a6714c5))
* **branches:** a denied branch probe no longer reads as a missing branch ([#149](https://github.com/Vivswan/github-settings-as-code/issues/149)) ([c1d6243](https://github.com/Vivswan/github-settings-as-code/commit/c1d62434c124cb8b49bf482884a9966b4498d43e))
* **branches:** compare actor lists case-insensitively and read an absent review holder as empty ([#269](https://github.com/Vivswan/github-settings-as-code/issues/269)) ([46ed70f](https://github.com/Vivswan/github-settings-as-code/commit/46ed70f329ebe39b23c9d0f99fa78a3f639ae219))
* **branches:** refuse a restrictions block without its users and teams lists at parse ([03f783e](https://github.com/Vivswan/github-settings-as-code/commit/03f783ee5d4ba0b373290ccf64c6b749d150f553))
* **branches:** report an omitted all-empty live restrictions holder and type required_status_checks.checks items ([917025c](https://github.com/Vivswan/github-settings-as-code/commit/917025ce2c42c3a2d60b15a203457e432a16b272))
* **branches:** seal GraphQL node-id lookups at execution so check mode never issues them ([#75](https://github.com/Vivswan/github-settings-as-code/issues/75)) ([feaf279](https://github.com/Vivswan/github-settings-as-code/commit/feaf279a69df4c125f33827ed5b300c18b657a4e)), closes [#73](https://github.com/Vivswan/github-settings-as-code/issues/73)
* centralize the token-leak sweep in the runner ([7dcc225](https://github.com/Vivswan/github-settings-as-code/commit/7dcc2256e80f56248284b77b7ef1c17decd3c5c2))
* **ci:** name the fuzz-issue inputs the action no longer defaults ([#186](https://github.com/Vivswan/github-settings-as-code/issues/186)) ([fded5f5](https://github.com/Vivswan/github-settings-as-code/commit/fded5f527679e8028a8eeb5dd77af39aa51c012d))
* classify rate limits structurally on every path ([65f97a2](https://github.com/Vivswan/github-settings-as-code/commit/65f97a2a86e85d60492889a85f28273996d48fd7))
* **cli:** each command's help names only the flags it accepts ([#182](https://github.com/Vivswan/github-settings-as-code/issues/182)) ([51a75e7](https://github.com/Vivswan/github-settings-as-code/commit/51a75e79d4df92282b4339f3571ec7f7107a3ac4))
* **contract:** classify definitive 404 rejections ahead of the permission branch ([#164](https://github.com/Vivswan/github-settings-as-code/issues/164)) ([8be6b7d](https://github.com/Vivswan/github-settings-as-code/commit/8be6b7d901e840e3088066699723e83e9f5ea8ec))
* **contract:** the plainData refusal names what JSON does with each bad item; the grant comment points at the generated docs; the validate truncation arms get their relation ([#231](https://github.com/Vivswan/github-settings-as-code/issues/231)) ([0118807](https://github.com/Vivswan/github-settings-as-code/commit/0118807afdb1fcef33d0b5b5d3b73d861c1a917e))
* correct mock identity minting and the pages resurrect bug ([9152a91](https://github.com/Vivswan/github-settings-as-code/commit/9152a91b6f1ef2dd8b5ef94223abb9d5dc72a663))
* cover every faultable section in the fuzz fault battery ([e41aa99](https://github.com/Vivswan/github-settings-as-code/commit/e41aa9916c9673941b40365347c77692352a16e1))
* **deps:** bump zod to 4.6.7, past CVE-2023-54404 that the fleet's trivy step fails on ([c93494d](https://github.com/Vivswan/github-settings-as-code/commit/c93494dc063497b2097ea1efd76d06bbf95b7ad0))
* derive owner-kind sensitivity from the section declaration ([0181f01](https://github.com/Vivswan/github-settings-as-code/commit/0181f01a752eb9675f48663d21e9ce70ef497b31))
* **dev:** a fresh checkout runs bun run check green; the trimmed OpenAPI file regenerates when absent ([#219](https://github.com/Vivswan/github-settings-as-code/issues/219)) ([7468741](https://github.com/Vivswan/github-settings-as-code/commit/746874159452dcece59b25187070b534643a9ac8))
* discover schema-corpus scenarios across all scenario roots ([d34d031](https://github.com/Vivswan/github-settings-as-code/commit/d34d0316af107fccf5c910352eae608dff39e91c))
* **discovery:** refuse "." and ".." as a repository owner or name ([#493](https://github.com/Vivswan/github-settings-as-code/issues/493)) ([693881d](https://github.com/Vivswan/github-settings-as-code/commit/693881daf1a4cbfd8af617824035a64e81fdc2ff))
* **e2e:** oracle never predicts a preflight abort for teams on a personal account ([#114](https://github.com/Vivswan/github-settings-as-code/issues/114)) ([152c7d9](https://github.com/Vivswan/github-settings-as-code/commit/152c7d98e9de002a9ffad32e06ed6a1bfaa17733))
* **e2e:** path param accessors read own keys only ([#158](https://github.com/Vivswan/github-settings-as-code/issues/158)) ([89c8ee8](https://github.com/Vivswan/github-settings-as-code/commit/89c8ee811d661baab9a4610ae7fc1f777276bd18))
* **e2e:** refuse a bad flag at the runner's entry instead of running everything, through node:util parseArgs ([#567](https://github.com/Vivswan/github-settings-as-code/issues/567)) ([9c734b8](https://github.com/Vivswan/github-settings-as-code/commit/9c734b88b7d4de79b685cc034fa8e5c47e4145ee))
* **engine:** judge secret references at validation, in excluded sections too ([bc0d7f6](https://github.com/Vivswan/github-settings-as-code/commit/bc0d7f6168ce7c850e23e9ba02ed762383f24383))
* **engine:** the validated brand has one mint; the marker injection re-validates ([df18966](https://github.com/Vivswan/github-settings-as-code/commit/df18966034faa435d5724ebcbbe40ab5cb5f1a18))
* **engine:** withhold a secret-carrying request's failure for any client ([#175](https://github.com/Vivswan/github-settings-as-code/issues/175)) ([14a5c72](https://github.com/Vivswan/github-settings-as-code/commit/14a5c72fe150a97d947d00a54b97467c2e5ab025))
* every count in a user-facing message takes the singular or the plural, never "(s)" ([#236](https://github.com/Vivswan/github-settings-as-code/issues/236)) ([5523d38](https://github.com/Vivswan/github-settings-as-code/commit/5523d38f714a27b293379596f8309a5e73305cd5))
* **flows:** the fleet summary says one repository; a duplicate private target is deduped under its redacted name ([#233](https://github.com/Vivswan/github-settings-as-code/issues/233)) ([d23fea1](https://github.com/Vivswan/github-settings-as-code/commit/d23fea17fb7ce70988ee530a02f3f82a404a6c8f))
* **fuzz:** refuse non-numeric iterations and seed ([#516](https://github.com/Vivswan/github-settings-as-code/issues/516)) ([abbcd6f](https://github.com/Vivswan/github-settings-as-code/commit/abbcd6feb2d067e1a1c29742ef90b004f4c7370d))
* **github:** keep the throttling plugin on under the test knob via an injected scheduler ([#161](https://github.com/Vivswan/github-settings-as-code/issues/161)) ([dbdcd7b](https://github.com/Vivswan/github-settings-as-code/commit/dbdcd7b265619c13d4d6f900f65eba716280dac5))
* **github:** pace every throttling group by the client's own scheduler ([#165](https://github.com/Vivswan/github-settings-as-code/issues/165)) ([d70d315](https://github.com/Vivswan/github-settings-as-code/commit/d70d31578167c1004c3820d5d184d4c7f4ae74c8))
* **github:** refuse a cyclic payload at its field instead of exhausting the stack ([#171](https://github.com/Vivswan/github-settings-as-code/issues/171)) ([9dc8e42](https://github.com/Vivswan/github-settings-as-code/commit/9dc8e429514aebfccc9519aecfaa2cbc4223e954))
* hand sections the parsed settings document instead of the raw one ([1ddc2f3](https://github.com/Vivswan/github-settings-as-code/commit/1ddc2f3ed9cf567e5bd5bb67d658d6ae28f3902a))
* harden release boundary checks and decouple the schema id from the release manifest ([f5c4c59](https://github.com/Vivswan/github-settings-as-code/commit/f5c4c59896053ed9ef5eecd44e550887dfe33959))
* harden the CI tooling ([6fb2603](https://github.com/Vivswan/github-settings-as-code/commit/6fb2603a57cfa6ed2d6fc98041fbb60dd2d18f7a))
* **inputs:** refuse a bad repos list and misplaced filters when the inputs are parsed ([#552](https://github.com/Vivswan/github-settings-as-code/issues/552)) ([8c2ac7e](https://github.com/Vivswan/github-settings-as-code/commit/8c2ac7efff862c20dcb500bb2dc233398e7b83c3))
* **io:** collectingIo masks captured text with the shared redactor ([#163](https://github.com/Vivswan/github-settings-as-code/issues/163)) ([a0faf1c](https://github.com/Vivswan/github-settings-as-code/commit/a0faf1cd2f4a427973478a33385572296767072a))
* keep spec-pinned gaps out of automatic graduation ([ae278c9](https://github.com/Vivswan/github-settings-as-code/commit/ae278c9f3770a8580727db917124a0cea32e164b))
* **layers:** a validation issue after a _remove entry names the entry by its index in the file ([5b4b750](https://github.com/Vivswan/github-settings-as-code/commit/5b4b7508caf7beb34d1a5b3c8c6e77404e54b7b7))
* **library:** gate findings on the packaging PR ([#156](https://github.com/Vivswan/github-settings-as-code/issues/156)) ([e4e8b4c](https://github.com/Vivswan/github-settings-as-code/commit/e4e8b4c1f7717100a5a96348fe0e2174ae6d5e0e))
* **library:** mergeSettings renders the fold the action writes; a null over nothing drops ([e725c08](https://github.com/Vivswan/github-settings-as-code/commit/e725c08621d92414afd124a1523fa8cf4f05750b))
* **milestones:** compare due_on by day so it converges ([c02395c](https://github.com/Vivswan/github-settings-as-code/commit/c02395cc90913e140364f8e31de5c7eae2c1bef7))
* **nightly:** file the curated e2e issue through the fleet action ([#160](https://github.com/Vivswan/github-settings-as-code/issues/160)) ([8ef9747](https://github.com/Vivswan/github-settings-as-code/commit/8ef974791d61264e69dcae81be481a645fb5a420))
* **nightly:** replay a fuzz artifact with the command its run wrote ([#157](https://github.com/Vivswan/github-settings-as-code/issues/157)) ([339e002](https://github.com/Vivswan/github-settings-as-code/commit/339e002d13cdcf4054d185bf44661695ccf7877e))
* parse live bodies through parseLive in the seven asserting sections ([56ca3e4](https://github.com/Vivswan/github-settings-as-code/commit/56ca3e41dc90981580c4d45057594ad8f4b74369))
* pass zod's schema layout through instead of guarding it ([#68](https://github.com/Vivswan/github-settings-as-code/issues/68)) ([64aad27](https://github.com/Vivswan/github-settings-as-code/commit/64aad276b2182d4a39175d15fe5e4e7b530345d0))
* reject required-sections entries excluded by the sections allowlist ([c1fc169](https://github.com/Vivswan/github-settings-as-code/commit/c1fc1699adc8027919464bea8eceb65b53fc81f2))
* **release:** follow the attestation bundle rename in the repo-owned asset check and SECURITY.md ([#76](https://github.com/Vivswan/github-settings-as-code/issues/76)) ([3704176](https://github.com/Vivswan/github-settings-as-code/commit/3704176cc0709d1c19a70765c925f033f4266ccd))
* **release:** keep next from moving back on a publish the registry has not yet shown ([#190](https://github.com/Vivswan/github-settings-as-code/issues/190)) ([c247bab](https://github.com/Vivswan/github-settings-as-code/commit/c247babde06fc16d8b1a0fb3e0ee4d3de44439cd))
* **release:** order pre-release versions by main's commit count, not the run number ([#197](https://github.com/Vivswan/github-settings-as-code/issues/197)) ([131780e](https://github.com/Vivswan/github-settings-as-code/commit/131780e1d385820500eda378f81c79da2335d72e))
* **release:** read release-please-config once and refuse a malformed one ([#515](https://github.com/Vivswan/github-settings-as-code/issues/515)) ([c959f7e](https://github.com/Vivswan/github-settings-as-code/commit/c959f7e8f47b4ebf7ca38d4fae28985b36b81ca3))
* **release:** read the major line in one advertisement and publish latest from the whole chain ([#172](https://github.com/Vivswan/github-settings-as-code/issues/172)) ([1312f3f](https://github.com/Vivswan/github-settings-as-code/commit/1312f3f04db9bde25256229f5409033c08958560))
* **release:** refuse a build tip whose Source trailer is not a full sha and fix the post-green coalescing note ([#176](https://github.com/Vivswan/github-settings-as-code/issues/176)) ([ee6c725](https://github.com/Vivswan/github-settings-as-code/commit/ee6c725a9b12beeddfe936dd29f51a25fc89a1f5))
* **report:** match report issues by their own body, open over closed, newest first ([#170](https://github.com/Vivswan/github-settings-as-code/issues/170)) ([8d5c1a8](https://github.com/Vivswan/github-settings-as-code/commit/8d5c1a88340e4227f7894e11f9059023c10031e3))
* **report:** paginate the report-issue lookups and scan by title, not creator ([#159](https://github.com/Vivswan/github-settings-as-code/issues/159)) ([631e1da](https://github.com/Vivswan/github-settings-as-code/commit/631e1da622e16f75c8c95caf3a2f7b8614c6d4a0))
* **rulesets:** bypass_actors hidden from a non-admin token is not drift ([#137](https://github.com/Vivswan/github-settings-as-code/issues/137)) ([b8df084](https://github.com/Vivswan/github-settings-as-code/commit/b8df084cb0af6bc15e6d7cf9afe68a6e3f68226e))
* **scripts:** parse tsc output once in the nightly type probe ([#506](https://github.com/Vivswan/github-settings-as-code/issues/506)) ([1048a1c](https://github.com/Vivswan/github-settings-as-code/commit/1048a1c5f8b2d544161e16097a49e3438a9e1d52))
* **scripts:** refuse layer names that share a mermaid id, and mark the count-word tripwire a BUG invariant ([#484](https://github.com/Vivswan/github-settings-as-code/issues/484)) ([949dffa](https://github.com/Vivswan/github-settings-as-code/commit/949dffa8b7a6d55bb1f291b012c9ef119f96ccf2))
* **scripts:** the permission count in the generated docs takes the helper; the npm-confirm line is pinned with an injectable pause ([#239](https://github.com/Vivswan/github-settings-as-code/issues/239)) ([e6897d8](https://github.com/Vivswan/github-settings-as-code/commit/e6897d81d3306fe4447c9e5b0c003bff2c3e8d0d))
* **sections:** author every slice open() so the exported SettingsFile parser agrees with the action ([f0bb1e1](https://github.com/Vivswan/github-settings-as-code/commit/f0bb1e13b553fa6636e5f3e2249db1a4fc1bee8f))
* **sections:** every shape rule reports beside a raw sibling instead of ending on it ([e1c62bd](https://github.com/Vivswan/github-settings-as-code/commit/e1c62bd5d9d394c2a2ec02509f630ef03e9f56ec))
* **sections:** import UndeclaredPolicyList where the secrets engine uses it ([#477](https://github.com/Vivswan/github-settings-as-code/issues/477)) ([8f8cd4d](https://github.com/Vivswan/github-settings-as-code/commit/8f8cd4dfcf052a5c91f9f4c94c88537ae4c2ab34))
* **sections:** make the impossible literal-with-routed-keys branch entry unrepresentable and declare the sealing-key read's phase ([#195](https://github.com/Vivswan/github-settings-as-code/issues/195)) ([95d081d](https://github.com/Vivswan/github-settings-as-code/commit/95d081d8d20d16661ef3caf0475e801b4d9ce5a5))
* **sections:** note unknown keys on the protection PUT and the routed actions mappings at check time ([56a0809](https://github.com/Vivswan/github-settings-as-code/commit/56a08096254a97287541de1203f70fbb048bed98))
* **sections:** note unknown pages keys at check time and accept Hyperscan start verbs ([899455f](https://github.com/Vivswan/github-settings-as-code/commit/899455f4df273710f600365afd4beee19c4dd55d))
* **sections:** report live values the full-payload write would drop, and refuse to apply over them ([62b27c0](https://github.com/Vivswan/github-settings-as-code/commit/62b27c01fb18e4c9997b2732a265cd852bf68445))
* **sections:** require the deploy key read_only flag, carry the label brands through the list section, deep-freeze the registries ([#187](https://github.com/Vivswan/github-settings-as-code/issues/187)) ([15ef0c9](https://github.com/Vivswan/github-settings-as-code/commit/15ef0c95905d21b541a19bfcc058fc4d6b88229a))
* **sections:** undeclared deletes before creates, a lens wire hook for the request body, one boundedString cap helper ([9675999](https://github.com/Vivswan/github-settings-as-code/commit/967599942af3d3a9fe25b6ffcddebc39ac3eb777))
* **settings:** refuse a settings file whose YAML aliases form a cycle ([#522](https://github.com/Vivswan/github-settings-as-code/issues/522)) ([44a3f29](https://github.com/Vivswan/github-settings-as-code/commit/44a3f29eb8b7616b6d1ebde6d0e9a86b8cf7d14c))
* **settings:** resolve YAML merge keys in the settings reader ([#262](https://github.com/Vivswan/github-settings-as-code/issues/262)) ([8977aea](https://github.com/Vivswan/github-settings-as-code/commit/8977aea70ec26d80f1e355f3cd9a85bf12963ba2))
* **settings:** unknown underscore keys fail everywhere; teams gets the _undeclared knob; GSAC_RETRY_BASE_MS ([05e6d41](https://github.com/Vivswan/github-settings-as-code/commit/05e6d410541988f63d92f74d5e00e47947bffe66))
* single-tag releases - version tags live only on packaged commits ([08d5585](https://github.com/Vivswan/github-settings-as-code/commit/08d5585b974e529898cf2121bfea220317c914c8))
* size the harness kill cap for the directed fuzz battery ([8543af8](https://github.com/Vivswan/github-settings-as-code/commit/8543af85d8178f736598e6565839df1c57b8334c))
* **snapshot:** a denied sub-read fails the section under on-missing-permission: fail ([#184](https://github.com/Vivswan/github-settings-as-code/issues/184)) ([04d8d35](https://github.com/Vivswan/github-settings-as-code/commit/04d8d356942f4435cd2962381bbb348f7daf989c))
* **snapshot:** refuse a destination the filesystem carries onto an authored file ([#179](https://github.com/Vivswan/github-settings-as-code/issues/179)) ([5b24963](https://github.com/Vivswan/github-settings-as-code/commit/5b249639e7e11c073197eae3fa8af6ecc1848539))
* strengthen the remaining per-section representations ([3fc0f85](https://github.com/Vivswan/github-settings-as-code/commit/3fc0f853f914d032e0bf5f746aee48357d062a03))
* **test:** match private-report heading markers without an HTML-comment regex ([#106](https://github.com/Vivswan/github-settings-as-code/issues/106)) ([33ff405](https://github.com/Vivswan/github-settings-as-code/commit/33ff40576b478606dce525da0ee0aa5bd64fd290))


### Performance Improvements

* **test:** configure fixture clones in the clone invocation ([#497](https://github.com/Vivswan/github-settings-as-code/issues/497)) ([f222023](https://github.com/Vivswan/github-settings-as-code/commit/f222023d3956958b1ea910ae477a2a19c39f8038))


### Documentation

* **upgrading:** link the v3 breaks to their guides ([8541b3d](https://github.com/Vivswan/github-settings-as-code/commit/8541b3d1c40c6e31a5f682d5c034495a76adbba2))


### Miscellaneous Chores

* drop the release-as pin and the machinery that retired it ([a2cc999](https://github.com/Vivswan/github-settings-as-code/commit/a2cc999d1936b9e72e7762778f3ac2ba58091ecc))


### Code Refactoring

* **discovery:** parse a repository slug once and carry the RepoRef ([1fbacfa](https://github.com/Vivswan/github-settings-as-code/commit/1fbacfa7f3fbb5c5a25c234cfbe63ea46fa05c93))
* **flows:** one owner per refusal, read, and write; one wording for both faces ([bd9b6dd](https://github.com/Vivswan/github-settings-as-code/commit/bd9b6dd3f92e9280a436279f6eccbfad541977ac))
* **flows:** one redaction seal for every target kind ([#204](https://github.com/Vivswan/github-settings-as-code/issues/204)) ([f1f938e](https://github.com/Vivswan/github-settings-as-code/commit/f1f938e48147d6dcf5c4255486a32c9b86a811ba))
* **flows:** one run outcome model for every mode ([#201](https://github.com/Vivswan/github-settings-as-code/issues/201)) ([033a9c6](https://github.com/Vivswan/github-settings-as-code/commit/033a9c6ea5ce54993a9b0fbc22a0f4b4b4868606))
* **github:** the client answers instead of throwing, and the ratchet reaches zero ([d52d4bb](https://github.com/Vivswan/github-settings-as-code/commit/d52d4bbe5dc3daccc5e91637c1e0653ceffc3a05))
* **library:** a documented public entry and an internal one; one naming family per layer ([d92b738](https://github.com/Vivswan/github-settings-as-code/commit/d92b738c9c32564e14d1e85ae3f48249454e8380))
* **release:** one immutable packaged commit per main sha; latest and vN move only forward; the build chain retires ([eac7de6](https://github.com/Vivswan/github-settings-as-code/commit/eac7de6a6d2bbe94562da4d514cc679654bed9cc))
* **rulesets:** fill target and enforcement at parse so an entry may omit them ([0adf417](https://github.com/Vivswan/github-settings-as-code/commit/0adf417ec136d79c2220a0de8ea49b5351fb3374))
* **sections:** environments plan through the secrets and variables engines; the sealing key is read at apply ([5dfc10a](https://github.com/Vivswan/github-settings-as-code/commit/5dfc10a39fbef174914c7e7df3322f67b1ecf06a))
* **sections:** milestones, webhooks, and rulesets join listSection; duplicate live items fail loudly everywhere ([2cb5c8a](https://github.com/Vivswan/github-settings-as-code/commit/2cb5c8acd665c096cc01a689f6d8cbaabb85ba7a))
* **sections:** one duplicate-live guard and identity rendering over every live list ([f7c72ff](https://github.com/Vivswan/github-settings-as-code/commit/f7c72ffac8d47497036149841a338c8d4e88badc))
* **sections:** one helper per repeated concept; the snapshot notes teams and collaborators leave out use the shared template ([aa1f86f](https://github.com/Vivswan/github-settings-as-code/commit/aa1f86fb74163c35ccde81634a025106b066e7d0))
* **sections:** section plans return Results instead of throwing ([7ede2bc](https://github.com/Vivswan/github-settings-as-code/commit/7ede2bc73281cf4d4204abeeac78afde2e4ca983))
* **sections:** the read port parses every live body, and the registry owns the owner probe ([cb772c5](https://github.com/Vivswan/github-settings-as-code/commit/cb772c57cb9890d18577db528ca48887d5714697))

## [2.0.0](https://github.com/Vivswan/github-settings-as-code/compare/v1.0.1...v2.0.0) (2026-08-11)

### ⚠ BREAKING CHANGES

- the action moved to Vivswan/github-settings-as-code; uses: references to Vivswan/repo-settings-as-code fail with "repository not found" and must be updated.
- branches[].protection.required_signatures now acts. Previously the key rode the protection PUT, where GitHub dropped it (check mode showed permanent drift). A settings file already carrying it will start toggling the signed-commit requirement on the first apply after upgrading - a stale required_signatures: false would REMOVE a hand-enabled requirement. Audit existing declarations for intent before moving to v2. The v1 line keeps the old inert behavior.
- actions.fork_pr_contributor_approval and actions.fork_pr_workflows_private_repos now act. Previously both keys fell through to the base permissions PUT, where GitHub ignored them and a notice said so. A settings file already carrying either key will start applying these policies on the first apply after upgrading; audit existing declarations for intent before moving to v2. The v1 line keeps the old inert behavior.
- actions.oidc_customization_sub now acts. Previously the key fell through to the base permissions PUT, where GitHub ignored it and a notice said so. A settings file already carrying the key will start customizing the OIDC subject claim template on the first apply after upgrading; audit existing declarations for intent before moving to v2. The v1 line keeps the old inert behavior.

### Features

- add issue-on-failure private-report channel (quiet on healthy runs) ([934a321](https://github.com/Vivswan/github-settings-as-code/commit/934a321d64d49470ced76b484f6f714fc2a2bbe4))
- enrich API rejection errors and reject unknown keys in closed sections ([7a44e90](https://github.com/Vivswan/github-settings-as-code/commit/7a44e90bc15016d7926b812000f22043d1f3058f))
- first-class GraphQL operation layer ([7d5279f](https://github.com/Vivswan/github-settings-as-code/commit/7d5279fcdae87c0985c9a6ecb637c89dcd38e2f7))
- let settings.yml choose the undeclared-resource policy per section ([372b884](https://github.com/Vivswan/github-settings-as-code/commit/372b8844f1274cdfac71d04b5c526d6d6714da8f))
- manage Actions artifact/log retention and cache limits ([8014910](https://github.com/Vivswan/github-settings-as-code/commit/8014910b884aece9cc71f974cef26db4656da74f))
- manage code quality setup and check suite preferences ([adab49e](https://github.com/Vivswan/github-settings-as-code/commit/adab49e76316dfab7122b30c114d7bde1f69b1ba))
- manage Copilot agents secrets and variables ([1d839e1](https://github.com/Vivswan/github-settings-as-code/commit/1d839e1797f622da2cb01331a8ec395cd56dcf0b))
- manage deploy keys ([a6f7ae1](https://github.com/Vivswan/github-settings-as-code/commit/a6f7ae1251177cd07c1ce6d0acc3176e3986f9b0))
- manage environment custom deployment protection rules ([f752ce8](https://github.com/Vivswan/github-settings-as-code/commit/f752ce8626e98689902e4f83463816fe25636139))
- manage environment deployment branch-policy patterns ([34eafe4](https://github.com/Vivswan/github-settings-as-code/commit/34eafe4e46dd12f6b17dfdf4987b7898270d1718))
- manage environment variables in the environments section ([1d272c3](https://github.com/Vivswan/github-settings-as-code/commit/1d272c355ed1b933080d1234b3925625ec1e1edb))
- manage environment, Dependabot, and Codespaces secrets ([c8bbe75](https://github.com/Vivswan/github-settings-as-code/commit/c8bbe75a91fadbfe241e152ab3fdcf3d52120309))
- manage fork pull request workflow policies from the actions section ([cd2bfcf](https://github.com/Vivswan/github-settings-as-code/commit/cd2bfcfb332cd789cb4d8d55a7ca40daefcdfec8))
- manage Git LFS enablement from the repository section ([a0195fa](https://github.com/Vivswan/github-settings-as-code/commit/a0195faf6bc2a8df6e68437a38c35c6d419020bc))
- manage immutable releases from the repository section ([f2582f7](https://github.com/Vivswan/github-settings-as-code/commit/f2582f7b8d66d5d7db79fad6b2b0f70788baa590))
- manage pinned environments ([c368c98](https://github.com/Vivswan/github-settings-as-code/commit/c368c98a52ee5d0a35028e2501423316b5c65023))
- manage repository Actions secrets ([0f8ea4e](https://github.com/Vivswan/github-settings-as-code/commit/0f8ea4e0ba0ffc23802bfd608fc979b40045eaf2))
- manage repository Actions variables ([780abf0](https://github.com/Vivswan/github-settings-as-code/commit/780abf0ec19c50279cc2454606492101bfbdebf7))
- manage repository custom property values ([b5bf3ac](https://github.com/Vivswan/github-settings-as-code/commit/b5bf3ac547b0ad84ae19427cf2da06b35b3911fb))
- manage repository interaction limits ([c8dd58d](https://github.com/Vivswan/github-settings-as-code/commit/c8dd58d04de93da9f76168f985654e5d54646065))
- manage repository secret scanning custom patterns ([05f614c](https://github.com/Vivswan/github-settings-as-code/commit/05f614c0a894e2a9599e81f03c7de593164ad9eb))
- manage repository webhooks ([85013d3](https://github.com/Vivswan/github-settings-as-code/commit/85013d3d6437bd78357dd37547c1426c80fb449b))
- manage required commit signatures in the branches section ([16bec9a](https://github.com/Vivswan/github-settings-as-code/commit/16bec9a328879af3a522e67fb80c86e50c4e6460))
- manage the Actions OIDC subject claim from the actions section ([c4e712f](https://github.com/Vivswan/github-settings-as-code/commit/c4e712fd4b929ba6553f2e54c3f1b53b6fd7971b))
- manage the pull request creation cap and bypass list ([e98fb3a](https://github.com/Vivswan/github-settings-as-code/commit/e98fb3ad58b2f8b78d759480cf096a483678a741))
- manage the sponsor button and issue creation policy ([97111fb](https://github.com/Vivswan/github-settings-as-code/commit/97111fb2fa66779f099e6daf3c0ac5c5b44b189f))
- manage wildcard branch protection, force-push bypassers, and required deployments ([085ac52](https://github.com/Vivswan/github-settings-as-code/commit/085ac52683eaacbda1d974cf19f5a6e38f774b71))
- move repo-owned CI and release logic to template extension points ([#12](https://github.com/Vivswan/github-settings-as-code/issues/12)) ([cdde9cc](https://github.com/Vivswan/github-settings-as-code/commit/cdde9ccbf867af6d257ce26f5eac8180930b4ca9))
- reconcile pending collaborator invitations ([cb92188](https://github.com/Vivswan/github-settings-as-code/commit/cb9218874d6a6956cb1a575ce64418ad8614c199))
- rename to github-settings-as-code ([9678cee](https://github.com/Vivswan/github-settings-as-code/commit/9678ceef5375ce7a30f70107ef441a496cf8653b))


### Bug Fixes

- **ci:** cover src/report in the changed-sections selector and openapi cache key ([a1c4302](https://github.com/Vivswan/github-settings-as-code/commit/a1c43023ab54ea3dca16dd61a2034d2b003756fd))
- declare dependabot default labels and realign SECURITY.md ([aa89a23](https://github.com/Vivswan/github-settings-as-code/commit/aa89a230e6dbe0f823dc7998c21edbed0b167972))
- drop connections for real in the e2e mock, on bun 1.3.14 ([791c4bf](https://github.com/Vivswan/github-settings-as-code/commit/791c4bfe668f02b1d72bdb8677f14fd390678ea5))
- **e2e:** keep body-presence checks active for requestOffSpec rejections ([43426a6](https://github.com/Vivswan/github-settings-as-code/commit/43426a6cca49370f6200acef20dbe368af190106))
- mark the secrets-and-vaults action pins for major-tag rewrites ([9d1f616](https://github.com/Vivswan/github-settings-as-code/commit/9d1f616eaf368f959b1761945619ca1926ecc659))
- name every offender in errors and carry engine invariants in types ([49b386a](https://github.com/Vivswan/github-settings-as-code/commit/49b386a1313173fdcf376c7698852f497a355626))
- preserve a rotated deploy key's live read_only flag ([a36da82](https://github.com/Vivswan/github-settings-as-code/commit/a36da82b4c2ca0a91549b40ca8a4a1e522b16bc4))
- re-enable declared protection rules the API reports as disabled ([b469a6f](https://github.com/Vivswan/github-settings-as-code/commit/b469a6fde4c32b20fe4abf4b895a0d4f525d39d6))
- reject invalid actions and repository declarations before any section writes ([85be8ef](https://github.com/Vivswan/github-settings-as-code/commit/85be8efd6355326f3814616580d8ff6586e7cbe7))
- silence and label intentional error noise in green runs ([a786ae6](https://github.com/Vivswan/github-settings-as-code/commit/a786ae682fc791c0be8fc1bc94881265d28c30ed))
- track secret-reference provenance structurally through the merge ([e9c223e](https://github.com/Vivswan/github-settings-as-code/commit/e9c223e2f828aee777270939948093e3467618c9))
- unpad flow-mapping braces in the pins cap scenario ([7b041fd](https://github.com/Vivswan/github-settings-as-code/commit/7b041fd13a4da8466f5b9c622993a04a7fc3ff73))
- write version-less secret scanning patterns the way the API allows ([6fa0cef](https://github.com/Vivswan/github-settings-as-code/commit/6fa0cefed39867bcd44d615da5e5bf0c22b237c1))

## [1.0.1](https://github.com/Vivswan/github-settings-as-code/compare/v1.0.0...v1.0.1) (2026-07-23)

### Bug Fixes

- **ci:** adopt the top-level modules format in .repo-platform.yml ([0d33581](https://github.com/Vivswan/github-settings-as-code/commit/0d33581fd15099b01692a1dadd91b4200322a173))
- **ci:** exclude the generated bundle from CodeQL and inline the suppression ([a5e286c](https://github.com/Vivswan/github-settings-as-code/commit/a5e286cfb79dcdd297263a8869e42d385b1562ba))
- **ci:** grant contents read so auto-assign can resolve CODEOWNERS ([494f2bd](https://github.com/Vivswan/github-settings-as-code/commit/494f2bdd57b66cba8c3243f81c5644ea73d824a8))
- **discovery:** redact private repositories from logs, summaries, and outputs ([fd8d105](https://github.com/Vivswan/github-settings-as-code/commit/fd8d105b6446d16a839937fa03007a853011366f))
- **engine:** move multi-repo label prefixing into the Io sink ([eec6ecb](https://github.com/Vivswan/github-settings-as-code/commit/eec6ecbae71a3512d5fd72e2fd20d0c78e619a5b))
- **quality:** flatten nested branches into guard clauses across the codebase ([1c0a3ce](https://github.com/Vivswan/github-settings-as-code/commit/1c0a3ce2ba3fce462918ccf0c4e6ff16f1ca9491))
- **report:** add the encrypted artifact report channel ([770dbb0](https://github.com/Vivswan/github-settings-as-code/commit/770dbb0434d2329b3e248abdf0042e34f43589f3))
- **report:** deliver full private-target reports via repo issues ([4465282](https://github.com/Vivswan/github-settings-as-code/commit/446528244592b16d4671d10738935d8e3bdcffa3))
- **report:** escape backslashes and bare CR in markdown table cells ([571166f](https://github.com/Vivswan/github-settings-as-code/commit/571166f6daeeff9c1cf62da7c540ba4c0ef7f066))
- **test:** add token-leak and self-consistency fuzz invariants ([089fe60](https://github.com/Vivswan/github-settings-as-code/commit/089fe600d6192cfd392153560ff2434d6979b62d))
- **test:** assert apply-convergence and state stability under fuzz ([193c6f2](https://github.com/Vivswan/github-settings-as-code/commit/193c6f28a1780725c8adf44f1ca33598cf4b4eeb))
- **test:** broaden input-mode validator fuzzing across the settings surface ([8c55504](https://github.com/Vivswan/github-settings-as-code/commit/8c555041bd001c7f8311cc537c42833a3012d835))
- **test:** close fuzz vacuity with a discovery guard and a live CI seed ([7c023fc](https://github.com/Vivswan/github-settings-as-code/commit/7c023fc1c7e63502d45ee8b17c6bf0db14faf0e8))
- **test:** extend the e2e harness with core-route faults, idempotence checks, and raw settings ([aa3cdbc](https://github.com/Vivswan/github-settings-as-code/commit/aa3cdbc35b0eb764c729bc944877b10d8ba0c752))
- **test:** fuzz live state so drift detection is actually tested ([9599759](https://github.com/Vivswan/github-settings-as-code/commit/9599759926164969019be4edf10358b4a6f42e8d))
- **test:** fuzz the dead corners of the input space ([7de5404](https://github.com/Vivswan/github-settings-as-code/commit/7de5404180041a15ba5eb2a45a335026a96d5e84))
- **test:** randomize fault targets and model 5xx and core-path faults ([4a80ac6](https://github.com/Vivswan/github-settings-as-code/commit/4a80ac65aa21fe327cfed028a8667fc67ab58e61))

## 1.0.0 (2026-07-22)

### Features

- actionable errors, per-call debug tracing, and coverage docs ([fe9c9c5](https://github.com/Vivswan/github-settings-as-code/commit/fe9c9c51b565f740a76324533e0eb3c34bd57a9f))
- add discovery filters for multi-repo "*" mode ([1d6531f](https://github.com/Vivswan/github-settings-as-code/commit/1d6531f22b8d46a088b4e0f017eb1e67d080a1a2))
- adopt octokit, actions/core, and zod for transport, IO, and validation ([ff89bb6](https://github.com/Vivswan/github-settings-as-code/commit/ff89bb6d3500b6917c3adc0a4a6f4118d397ab39))
- api-version input, self-updating pre-commit, bundle-freshness test ([a836718](https://github.com/Vivswan/github-settings-as-code/commit/a83671815b3bce667f0784ff5befe950fd0c552d))
- apply own settings with the action at HEAD ([4dac8fc](https://github.com/Vivswan/github-settings-as-code/commit/4dac8fc756ec7bffb439896a92febbf6028a263a))
- declarative section permissions and endpoint dictionaries ([de24164](https://github.com/Vivswan/github-settings-as-code/commit/de2416411d32eda6f38c145890a8d8091ea3a5a2))
- five new settings surfaces, audit fixes, and structural refactors ([30e2dd2](https://github.com/Vivswan/github-settings-as-code/commit/30e2dd2e932776302d563536282a5e7f969aa62b))
- forward-compatible key routing in the actions section ([1818569](https://github.com/Vivswan/github-settings-as-code/commit/1818569cad66a37d174090dada741e058ee13307))
- full passthrough in every section plus coverage inventory ([34f108a](https://github.com/Vivswan/github-settings-as-code/commit/34f108a30e5f925e783e17279be8abeadbb42c4d))
- initial settings-as-code action ([6e4857f](https://github.com/Vivswan/github-settings-as-code/commit/6e4857f78bf37304a3e115b42f6c4b99a2018cf7))
- multi-repo mode with central files, remote settings, and a defaults layer ([04b379e](https://github.com/Vivswan/github-settings-as-code/commit/04b379e10e236e753eed740d27c3f809b526d2ed))
- node24 runtime and husky pre-commit hook ([ba04830](https://github.com/Vivswan/github-settings-as-code/commit/ba04830806226425d9e8b3375ff2651a26d78e73))
- preflight barrier makes strict applies all-or-nothing ([a92173f](https://github.com/Vivswan/github-settings-as-code/commit/a92173fe5ada43a5bbc3602ae332a9d30b1a4e6e))
- publish generated settings.yml JSON Schema ([b706fa9](https://github.com/Vivswan/github-settings-as-code/commit/b706fa9287569b0d9c7be7e4a073e28d4e0e3419))


### Bug Fixes

- enforce read-only preflight probes and guard check-mode purity ([009def9](https://github.com/Vivswan/github-settings-as-code/commit/009def97ad53a5ab84416cc4416a930a21c67ba9))
- environments PUT status and write-throttle scaling, found by the new e2e fuzz harness ([b032024](https://github.com/Vivswan/github-settings-as-code/commit/b03202487bb0e0149b34304464cfe2ca08ea615a))
- escape backslashes before pipes in the summary table ([6684569](https://github.com/Vivswan/github-settings-as-code/commit/668456951edcad3701955467d082a56f7f7928e0))
- format the e2e mock files that landed mid-refinement ([8911068](https://github.com/Vivswan/github-settings-as-code/commit/89110689a6b2476c663fb3f0ea8a9a292139fe0f))
- make the unrecognized actions-key note mode-aware and name the enabled value ([1d3bc0a](https://github.com/Vivswan/github-settings-as-code/commit/1d3bc0a4c78dd76854e7eb119438dd6a86e7c2c0))
- pin bun via .bun-version so CI rebuilds the bundle byte-identically ([4e7f2bc](https://github.com/Vivswan/github-settings-as-code/commit/4e7f2bcf59d5d477e1bb6727ba5c3bf33dcadbdf))
- print the final result on stdout ([76b258d](https://github.com/Vivswan/github-settings-as-code/commit/76b258d05785ea3d5fbed0ca62329811ae4a5557))
- rate-limit discovery advice, shared constants, docs pinned to code ([cf8f291](https://github.com/Vivswan/github-settings-as-code/commit/cf8f291ca25222b28c8d6db1e28b14e387153714))
- reject duplicate ruleset and branch declarations before any API call ([441ed49](https://github.com/Vivswan/github-settings-as-code/commit/441ed4956f95272517bdf058286c78e5a2acdb50))
- shape-check the fields section handlers dereference ([c9a8585](https://github.com/Vivswan/github-settings-as-code/commit/c9a8585d16d8a18b790e71bef1704067d25fb991))
- teams org grading, nightly issue auto-assignment, and fuzz artifact hygiene ([f0378f0](https://github.com/Vivswan/github-settings-as-code/commit/f0378f0c0e641978bf387c60bedf6471f4af652b))
- unique marketplace name and shorter description ([9508134](https://github.com/Vivswan/github-settings-as-code/commit/9508134821b3197a81476bc4033ebebd413bc239))
