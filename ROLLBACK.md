# UNS recovery and restoration runbook — RC 6

## 1. Scope and release gate

The recovery site is a patched reconstruction of v1.6.0 (production commit `0bf2e97`), not the expired original Pages artifact. Never deploy raw v1.6.0 or revert main to its old deployment workflow. The patched recovery client pauses all online Escape Together rooms without changing their saved state; the five other online games remain available. This is a client-side guard, not a server-side restriction on unmodified clients. Recovery is network-only.

Do not deploy until the independent audit, hosted verification and live Firebase configuration checks pass. Local tests are not proof of hosted deployment. Record the baseline commit, recovery patch, modern commit, Node/npm versions, build logs, archive digest and audit results outside the public site. Never package private rules, credentials, environment files, account identifiers or QA data.

## 2. Prepare and verify the recovery artifact

Build the patched baseline in its separate worktree using the same four production Firebase variables; test both builds. Use a fresh output directory. From the modern project in PowerShell:

```powershell
node scripts/prepare-rollback.mjs "../UNS-Rollback-v1.6.0/dist" "../UNS-Recovery-New" "./dist" "../UNS-Rollback-v1.6.0/package-lock.json" "./package-lock.json"
$stage = "../UNS-Recovery-New-Staging"
New-Item -ItemType Directory -Path $stage -ErrorAction Stop
Copy-Item "../UNS-Recovery-New" "$stage/site" -Recurse
Copy-Item "../UNS-Recovery-New.sha256" "$stage/recovery.sha256"
@'
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path('../UNS-Recovery-New-Staging')
with ZipFile('../recovery-new.zip', 'x', compression=ZIP_DEFLATED) as archive:
    for path in sorted(root.rglob('*')):
        if path.is_symlink():
            raise ValueError(f'Unexpected symlink: {path}')
        if path.is_file():
            archive.write(path, arcname=path.relative_to(root).as_posix())
'@ | python -
$expected = (Get-FileHash "../recovery-new.zip" -Algorithm SHA256).Hash.ToLowerInvariant()
$expected | Set-Content "../recovery-new.zip.sha256" -Encoding ascii
python scripts/verify-recovery.py "../recovery-new.zip" $expected "../UNS-Recovery-New-Verified"
if ($LASTEXITCODE -ne 0) { throw 'Recovery verification failed' }
```

Use trusted, existing parent directories without symlinks or junctions. Do not reuse output directories. Stop on any failed command. Do not use Windows Compress-Archive for this package: ZIP member paths must use forward slashes. The archive root contains `site/` and `recovery.sha256`. The verifier checks the trusted archive digest, manifest coverage, individual file hashes, worker and required notices before extraction. It is not designed to resist concurrent malicious local filesystem changes.

The existing RC 6 candidate is `../recovery-portable.zip`, with 101 verified site files and SHA-256:

```
a60d772e876830b86e745fa0682e668424fd1a842d194f833ed175ea8a1c8ead
```

Do not regenerate it merely to rename it. A newly generated archive requires a new digest, audit and corresponding workflow pin. Run `python -m unittest discover -s tests -p test_verify_recovery.py -v` on Windows and Ubuntu; record skipped tests separately.

## 3. Durable retention and hosted verification

The audited recovery archive is retained as `recovery.zip` in GitHub Release `uns-recovery-rc6`.

- Recovery files: 101
- Archive size: 1,297,284 bytes
- SHA-256: `a60d772e876830b86e745fa0682e668424fd1a842d194f833ed175ea8a1c8ead`

Keep a separate local backup and independently recorded digest. Release assets can be replaced or deleted, so digest verification is mandatory. Never upload private credentials, account identifiers, environment files or QA data. Keep the release until superseded by a separately audited recovery package.

### 3.1 Safe default-branch onboarding

The following procedure was completed on 2026-12-05:

1. Confirmed production baseline `0bf2e97` and candidate `00a95b5`.
2. Disabled Deploy UNS (workflow ID `439424666`).
3. Confirmed no running, queued, waiting or pending workflow runs.
4. Created an isolated worktree from `origin/main`.
5. Imported only the following audited files from RC 6:
   - `.github/workflows/recovery.yml`
   - `scripts/verify-recovery.py`
   - `recovery/sw.js`
6. Verified the local archive, all 101 recovery files and exact Git content equality with RC 6.
7. Created infrastructure-only commit `9f2e2a6392b0256459759c2d6af043525c02f800`.
8. Performed a dry-run push, followed by a normal fast-forward push to main.
9. Confirmed Deploy UNS remained disabled and UNS Recovery became active.
10. Confirmed no new deployment run was triggered.

Do not merge the modern candidate merely to enable recovery dispatch. Never force-push main. Stop if unexpected changes or competing workflow runs are detected.

### 3.2 Hosted verification evidence

Normal workflow verification:

- Run ID: `47499277570`
- Branch: develop
- Commit: `00a95b5cffd5911908752a0a5dc2cf6b29370642`
- Build: success
- Deployment: skipped

Recovery workflow verification:

- Run ID: `47541631971`
- Workflow ID: `442164139`
- Branch: main
- Commit: `9f2e2a6392b0256459759c2d6af043525c02f800`
- Runner: Ubuntu 26.04.1 LTS
- Input: `deploy=false`
- Archive retrieval: success
- Archive and file verification: 101/101
- Pages artifact upload: skipped
- Deployment job: skipped
- Overall conclusion: success

Verification URL: https://github.com/AKousaX/UNS/actions/runs/47541631971

For future verify-only checks, dispatch UNS Recovery on main with `release_tag=uns-recovery-rc6`, the trusted SHA-256 above and `deploy=false`. Confirm that all 101 files pass verification and both Pages upload and deployment are skipped.

The normal Deploy UNS workflow downloads the retained release, verifies its pinned digest and adds recovery assets after PWA generation. Missing or modified recovery archives must fail the build.

Keep Deploy UNS disabled until explicit release approval. A successful verify-only run is not proof of an actual recovery deployment.

## 4. Isolated browser rehearsal

Use an isolated localhost server with the same `/UNS/` scope, separate browser profiles and synthetic accounts or an emulator. Do not change production. Build modern dist, then run `node scripts/retain-recovery-assets.mjs <verified-recovery-directory> ./dist` (after PWA generation). Confirm the three recovery assets exist and the modern worker still precaches 15 assets for this candidate.

- Start modern, install its worker, open multiple tabs and an installed app. Set localStorage, IndexedDB and sessionStorage sentinels and an unrelated cache.
- Switch the served directory to the verified recovery site. Use ordinary online navigation and wait for browser update detection and worker activation. The first navigation may still show modern; navigate again after activation. Do not call registration.update(), unregister workers or clear storage as part of the acceptance test.
- Verify `/UNS/sw.js` returns HTTP 200 with JavaScript MIME type. The recovery worker skips waiting, claims clients, removes only scoped UNS shell caches and does not intercept fetch. Legacy unscoped caches remain. Verify modern open tabs can load their lazy chunks and complete an active game without forced reload.
- Verify saved online Escape rooms remain unchanged when recovery attempts actions; test the five other online games. Verify notices and all sentinels. Test offline interruption and reconnect; recovery cannot activate without connectivity and is not an offline app.
- Restore modern dist including retained recovery assets. Verify an open recovery tab can load its lazy online chunk, then finish or abandon its round and reload into modern. Verify modern worker activation, offline navigation and saved adventure resumption. Close old tabs if normal worker activation is waiting for them. Repeat the cycle twice.

Record browser versions, results, HTTP statuses and asset hashes. Actual mobile installation and live Firebase tests are separate from emulator results.

## 5. Production recovery (only after release approval)

Confirm the retained archive and digest, live Firebase configuration and main workflow revision. Stop initiating normal deployments; inspect active and pending Pages jobs. Both deployment jobs share the `pages` concurrency group with `cancel-in-progress: false`. This protects running jobs from automatic concurrency cancellation but does not guarantee FIFO or preserve all pending jobs. Configure independent environment approval where supported; otherwise require explicit operator review. Do not dispatch competing deployments.

Run the verify-only workflow first. After approval, dispatch UNS Recovery on main with the same release tag and trusted digest, setting `deploy=true`. Confirm the verify job succeeds, uploads the verified site and the approved deployment job succeeds. Never deploy a raw baseline or delete the worker URL.

Check live HTML and assets, `/UNS/sw.js`, notices, both authorized accounts, paused Escape rooms and five other online games. Check fresh and previously controlled browsers. Existing tabs are not forcibly reloaded; finish or abandon a round and reload after activation. Offline clients must reconnect. If verification fails, stop and investigate rather than clearing user data or repeatedly deploying.

## 6. Restore modern service

After fixing and approving the modern release, run normal deployment on main. Its build must verify the retained recovery archive and append the three recovery assets after generating the worker. Verify the deployment succeeded and both modern and recovery chunks return HTTP 200. Open recovery tabs can finish or abandon their rounds before reloading; normal modern worker activation may wait for old tabs to close. Confirm modern version, notices, both accounts, invitations, saved Escape progress, reconnect and offline navigation. Keep the recovery artifact and audit evidence.

## 7. Release gate status

Verification recorded on 2026-12-05.

### Completed checks

- Durable recovery release retention.
- Portable archive SHA-256 verification.
- Verification of all 101 recovery files.
- Ubuntu recovery verifier tests: 5 passed.
- Invalid recovery fixtures: 18 rejected.
- Functional tests: 67 passed.
- Firebase emulator tests: 9 passed.
- Independent browser and transaction recovery rehearsal.
- Bidirectional lazy asset continuity.
- Dependency security audits: zero reported vulnerabilities.
- Hosted normal workflow verification.
- Safe default-branch recovery workflow onboarding.
- Hosted recovery verification with `deploy=false`.
- Firebase production configuration: 6/6 operator-confirmed checks.
- GitHub Actions production variable names: 4/4 confirmed.
- Local RC 6 application against production Firebase: 13/13 operator-confirmed acceptance checks.

### Remaining release gates

- Independent final audit of the onboarding procedure and updated runbook.
- Explicit operator GO decision.
- Review of the final release commit and version metadata.
- Controlled integration and deployment of the approved modern release.
- Post-deployment verification on the actual GitHub Pages origin.
- Mobile PWA installation and update verification where applicable.

The local production Firebase acceptance test does not establish that the modern application has been deployed successfully.

Actual production recovery deployment has not been performed. The recovery deployment procedure remains reserved for an approved recovery operation.

The Firestore bundle size warning remains a known observation, not evidence of a recovery failure.

Do not mark the release GO based on this document alone. Preserve the audit evidence and do not expose private account information.
