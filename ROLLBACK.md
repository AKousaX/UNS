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

After reviewing the archive for public-only content, retain the exact candidate bytes as the asset `recovery.zip` in GitHub Release `uns-recovery-rc6`. Keep a separate local backup and independently recorded digest. Renaming a file does not change its hash; repacking does. Release assets can be replaced or deleted, so the digest is mandatory. Do not upload source archives containing private files. Keep the release until superseded by a separately audited recovery package.

The normal Deploy UNS workflow downloads this release, verifies the pinned digest, and adds recovery assets after PWA generation. A missing or changed archive must fail the build. Test the normal workflow on develop and confirm the build succeeds and deploy is skipped. The recovery workflow is manually dispatched; GitHub requires its workflow file to exist on the default branch before dispatch is available. Plan a reviewed workflow-only integration on main if needed, without triggering a site deployment; do not merge the candidate merely to test dispatch. The current normal workflow triggers on main pushes, so a safe integration procedure must be established first.

When dispatch is available, run UNS Recovery with `release_tag=uns-recovery-rc6`, the independently recorded SHA-256 above, and `deploy=false`. Verify successful Ubuntu retrieval and extraction of all 101 files. Both Pages artifact upload and deployment must be skipped in this mode. Record run IDs and logs. Hosted verification remains pending until observed.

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

## 7. Remaining gates

Ubuntu verification of the real portable archive, hosted build permissions and workflow dispatch, durable release retention, independent browser/transaction rehearsal and live production checks remain required. Do not mark the release GO based on this document alone. The Firestore bundle size warning is a known observation, not evidence of a recovery failure.
