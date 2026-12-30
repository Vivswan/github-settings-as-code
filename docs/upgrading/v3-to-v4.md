---
order: 30
---

# Upgrading from v3 to v4

Six breaks. Five are settings-file mistakes v3 parsed, then noted or warned about and ran anyway. v4 refuses each when the file is parsed, naming the key and the fix, before any section is read or written ([what the parse refuses](../reference/semantics.md#what-the-parse-refuses)).

The sixth is for private reports sealed to a hardware plugin's recipient. The 4.0.0 entry of the [CHANGELOG](https://github.com/Vivswan/github-settings-as-code/blob/main/CHANGELOG.md) carries the release notes. Do the audit step before you move the pin.

## 1. A private report sealed to a tagged recipient needs the plugin's newer release

v4 seals a private report delivered as an artifact (`private-report: artifact`) to a tagged recipient (`age1tag1...` or `age1tagpq1...`) with age 1.4's v2 stanza. Opening it needs age-plugin-se 0.3.0 or age-plugin-yubikey 0.6.0 or later, and a YubiKey identity file written before 0.6.0 has to be regenerated first. A report sealed to an X25519 (`age1...`) or post-quantum (`age1pq1...`) recipient opens as before, and a report posted to an issue is never sealed.

Fix: upgrade the plugin on every machine that opens reports before the first v4 run, and regenerate a pre-0.6.0 YubiKey identity file ([delivering a private report](../operate/private-repositories.md#delivering-a-private-report) has the command).

## 2. A key GitHub only reports is refused

```text
v3   labels:
       - name: bug
         color: d73a4a
         id: 5                        # ::notice::labels[bug]: "id" is a value GitHub reports, not a setting it accepts (the GET returns it, neither the POST nor the PATCH takes it), so a declared value that differs from the live one drifts on every check and its update re-runs on every apply without converging; remove it from the settings file
                                      # labels: updated label "bug"

v4   settings.yml has malformed section entries: labels[0].id: id is a value GitHub reports, not a setting it accepts (the GET returns it, neither the POST nor the PATCH takes it), so a declared value could never be applied; remove it from the settings file
```

The same refusal covers every key a section's GET reports and no write takes. Each section's notes on the [coverage](../reference/coverage.md) page name them:

- `labels`, `milestones`, `rulesets`, `webhooks`, `autolinks`, `deploy_keys`: an entry's reported keys, such as `id`, `node_id`, `url`, or a timestamp (the set varies by section)
- `environments`: an environment's reported keys (`id`, `node_id`, `url`, and the rest of its list), and a deployment branch policy pattern's `id` and `node_id`
- `actions_variables`, `agents_variables`, an environment's `variables`: `created_at` and `updated_at`

In v3 the label's `id` rode the PATCH and was ignored. A webhook's `id` made the create POST fail while no hook existed yet. A deploy key's `id` deleted and recreated the key on every apply while it differed from the live one.

Fix: delete the key from the settings file.

## 3. `repository.private` beside a `visibility` that means the other value

```text
v3   repository:
       private: true
       visibility: public             # ::notice::repository.private: true contradicts repository.visibility: "public", which means private: false, so if GitHub keeps only one of them check reports the other as drift on every run. Remove private or visibility from the settings file
                                      # drift: repository.private: true != false

v4   settings.yml has malformed section entries: repository.private: private: true contradicts visibility: "public", which means private: false; the two cannot both hold, so the file can never match the repository. Remove private or visibility from the settings file
```

Fix: remove `private` or `visibility`. `visibility: public` means `private: false`, and `private` or `internal` means `private: true`.

## 4. `repository.security_and_analysis: null`

```text
v3   repository:
       security_and_analysis: null    # ::notice::repository.security_and_analysis: null names no feature to turn off, so check reports drift while the live repository has the mapping, and if GitHub ignores the null no apply clears it. Remove the key, or write each feature's status ("enabled" or "disabled") instead
                                      # drift: repository.security_and_analysis: expected empty, live has {"secret_scanning":{"status":"enabled"}}

v4   settings.yml has malformed section entries: repository.security_and_analysis has no empty state; write a mapping of its fields
```

Fix: remove the key, or write each feature's status. For `@vivswan/github-settings-as-code` consumers, `security_and_analysis` under `SectionInput<"repository">` (and so `SettingsFile`) no longer admits `null`, so a `null` there stops compiling.

## 5. A top-level `_layering` outside its values, in a single document

```text
v3   _layering: banana               # ::warning::settings.yml: _layering must be one of "replace", "shallow", "deep"; got a string that is none of them. A single document is not folded, so the directive is not read and the run goes on; mode: render refuses this file as a layer. Write one of the values, or remove the key; the next major version refuses it here too
     labels:
       - name: bug                    # labels: created label "bug"

v4   settings.yml has malformed section entries: _layering must be one of "replace", "shallow", "deep"; got a string that is none of them. Write one of the values at the top of the file, or remove the key
```

Fix: write `replace`, `shallow`, or `deep`, or remove the key. A layer of `mode: render` was refused for the same value in v3 already.

## 6. `_remove` on an entry of a list that is not keyed

```text
v3   rulesets:
       - name: r
         target: branch
         enforcement: active
         bypass_actors:
           - actor_id: 1
             actor_type: Team
             bypass_mode: always
             _remove: true            # ::warning::settings.yml: rulesets[0].bypass_actors[0]._remove: _remove belongs on an entry of a keyed list, and this list is not keyed, so it removes nothing and passes through as a field of the entry. Remove the key; the next major version refuses it
                                      # rulesets: created ruleset "r"

v4   settings.yml has malformed section entries: rulesets[0].bypass_actors[0]._remove: _remove belongs on an entry of a keyed list, and this list is not keyed, so it removes nothing. Remove the key
```

Fix: remove the key. `_remove: true` belongs on a keyed entry of a layer ([layering: refusals](../operate/layering.md#refusals)). A single document refuses a keyed one too, as it did in v3.

## The audit step

1. If private reports are artifacts sealed to a tagged recipient, upgrade the age plugins on every machine that opens them, and regenerate a pre-0.6.0 YubiKey identity file (break 1). The first v4 check already seals its report the new way.
2. Move the pin to `@v4` with `mode: check`. A file with any of the five mistakes is refused before any section is read or written, and the error names the keys (a section's shape errors stop at five, with a count of the rest). v4 validates every section of the file, the ones the `sections` input leaves out included, so a key v3 never reached is named too.
3. Fix each key the error names, and check again until validation succeeds. A `drift` result after that is the live repository differing from the file ([check mode](../operate/check-mode.md)), to read before you apply.
4. Switch back to `mode: apply`.

The v3 line keeps the notes and warnings, so a file you cannot fix yet can stay on `@v3` until you can.
