# Roshan Health Hub — Project State Snapshot

**Snapshot date:** 2026-11-29  
**Repository:** `crauch2088-source/roshan-health-hub`  
**Evidence sources:** GitHub branch/PR/workflow APIs, Vercel Production deployment metadata, and read-only Supabase catalog/ACL/migration queries. This snapshot supersedes the 2026-11-25 state in this file.

## Executive state

- Main at this snapshot: `7c2cfee0dbd55ae1333c5af8cc1598294ecdfe06` (documentation-only PR #303 merge). The last application-code baseline is `50c24eab`, which merged PR #250; `40b1b216` is the CI-only PR #298 merge and `d4acad9e` is the docs-only PR #302 merge.
- Vercel Production: **READY / PROMOTED** from `50c24eab`. Later main commits `40b1b216` (CI-only PR #298), `d4acad9e` (docs-only PR #302) and `7c2cfee0` (docs-only PR #303) were skipped by the ignored-build step; Production remains on `50c24eab`.
- GitHub `main` protection: **disabled** (`protected=false`; required status checks are off). Issue #253 remains open and requires owner-level repository settings.
- Open implementation/review pull requests: **19** (documentation-only PRs excluded). Open issues: **4** (#199, #217, #218, #253).
- PR #250, PR #298, PR #299, PR #302 and PR #303 are merged. PR #260 is closed unmerged and superseded by PR #300.
- No Supabase mutation, Production migration, deployment promotion, or production-data write was performed during this review campaign.

## Hosted database state — read-only

| Measure | Production | QA |
|---|---:|---:|
| Project ref | `jewzonxplxhogqrnhosl` | `hopfohcnrtbiqjkgeukz` |
| PostgreSQL | 17.6 | 17.11 |
| Migration rows | 129 | 32 |
| Latest migration | `20261102232941` | `20261125225912` |
| Public base tables | 56 | 58 |
| Public tables with RLS | 56/56 | 58/58 |

The migration counts are environment-specific and must not be reconciled by replaying the entire QA history into Production. No migration ledger rows may be edited to manufacture parity.

### Security and pharmacy ACL findings

- QA has the Phase 55, 55B, 57, 57B, 61, 61B and 61C work recorded in its live migration history. Phase 62 and Phase 63 are candidate-only and are not applied to QA or Production.
- Production does **not** have the Phase 55/55B, 57/57B, 61/61B or 61C chain. Its invoice-linked dispense functions still lack the canonical pharmacist role boundary.
- Production `private` schema grants USAGE to `authenticated`. Both `private.app_has_claim_branch` and trigger-only `private.sync_user_role_text` have default/PUBLIC EXECUTE ACLs. Because the schema is reachable, `authenticated` can directly invoke `app_has_claim_branch`; `sync_user_role_text` is a trigger function and is not directly callable as an ordinary function, but its ACL is still broader than required. `anon` lacks `private` schema USAGE. QA has explicit owner-only ACLs for the corresponding private helpers.
- Production `public.fn_dispense_prescription_with_invoice` and `public.atomic_pharmacy_dispense` remain executable by `authenticated` and `authenticator`; QA grants the active public entry points to `authenticated` only.
- PR #300 is the forward-only Phase 55B ACL/policy correction. Its exact-head CI is green, and Phase 55B is already recorded in QA as the latest migration. Production remains unchanged until the full release gates pass.

### Migration provenance

- PR #301 restores the Phase 61 source to the SQL actually applied in QA and adds a literal-aware SQL lexical normalizer. Six source/payload hashes (Phase 55, 57, 57B, 61, 61B and 61C) now match the read-only QA migration statements. Its exact-head CI is green; the PR is still open pending independent review.
- Phase 61C is present in `main` through merged PR #250 and is recorded in QA at `20261125220954`; it is not applied to Production.
- The production rollout must follow the verified migration dependency chain and live manifest, not a guessed chronological replay. Phase 55/55B ACL repair and Phase 57 → 57B → 61 → 61B → 61C dispense prerequisites must be reconciled as one controlled plan before any Production DDL.

## Current implementation PRs

| PR | Current state | Exact head / evidence | Remaining gate |
|---|---|---|---|
| #250 | Merged to main on 2026-11-25 | Merge commit `50c24eab`; PostgreSQL 17, atomicity and role-guard workflows passed | Production migration chain, independent review and pharmacist acceptance |
| #300 | Open, non-Draft | `af26d4b0`; 6/6 workflows passed; redundant Phase 55B replay removed while explicit idempotence replay remains | Independent SQL/security review; Production ACL remains open |
| #301 | Open, non-Draft | `93233d87`; 8/8 workflows passed; local Node parity test 3/3; six QA source hashes match | Independent SQL/source-provenance review |
| #293 | Open, Draft | `dc7e101a`; 8/8 workflows passed, including Phase 62 PostgreSQL 17 integration and two-session concurrency | Independent SQL/security review and authenticated pharmacist QA acceptance |
| #294 | Open, Draft; old base | `88417c6d`; configured workflows passed, including PostgreSQL 17 inventory ledger and two-session concurrency tests | Sync with current main, deterministic lock-barrier strengthening, historical stock-ledger baseline and independent review |
| #296 | Open, Draft; stale base/conflict | `e8e1c961`; exact-head 8/8 workflows passed; QA-only operational fixes | Reconcile against current main, resolve mergeability, integrated QA acceptance |
| #297 | Open, Draft | `3f224e25`; DR evidence workflow passed | Full DR policy/rehearsal, Storage/Vault/control-plane recovery and owner acceptance |

Additional open implementation/review PRs: #210 medicine identity and pack attestation; #291 ICD-10 validation; #292 pediatric dose/concentration/route governance; #258 saved prescription/document printing; #280 invoice-payment retry idempotency; #290 PHI-safe readiness/telemetry; #287 Phase 61 indexes; #269 correction no-side-effect tests; #254 Repomix snapshots; #256 CI path routing; #288 optional Antigravity setup; #157 npm major updates; #263 medicine-catalogue review report.

PR #293 now includes exact-payload idempotency retries, fail-closed unknown-expiry quarantine restock, fail-closed missing/ambiguous historical price snapshots for compensation, a stable cancellation-history assertion, canonical pharmacist UI gating and Prettier formatting. These changes are tested in disposable PostgreSQL 17 CI fixtures; they have not been applied to a hosted database.

## Release and operational gates

1. **Production security:** independent second-person review of Phase 55B ACLs, Phase 61B/61C role boundaries, signatures, owners, search paths, grants, branch/visit/invoice binding, RLS and rollback behavior.
2. **Migration safety:** exact ordered migration/source/ledger reconciliation; fresh encrypted backup; isolated restore and integrity read-back before any Production DDL.
3. **Disaster recovery:** database restore evidence exists, but accepted RPO/RTO/retention/cadence, timed control-plane reconstruction, Storage object-byte recovery, Vault/secrets recovery and an independent timed rehearsal remain open under Issue #199 / PR #297.
4. **Clinical and operational acceptance:** authenticated QA journeys with synthetic identities, pharmacist cancellation/return/quarantine workflow acceptance, all required roles, branch isolation, and staff UAT remain pending.
5. **Physical devices:** A4/thermal/mobile print acceptance remains a real-device gate; automated layout tests do not satisfy it.
6. **Clinical policy:** pediatric protocol activation and ICD-10 local adoption remain clinician-approved decisions; software tests do not constitute clinical sign-off.
7. **Repository governance:** Issue #253 remains open. `main` is currently unprotected; owner-level branch protection and independent-reviewer availability must be resolved without locking the sole maintainer out.

## Owner-only actions — do not block unrelated engineering

- Configure branch protection/rulesets and a viable independent-review path (Issue #253).
- Complete the local encrypted-backup/decryption toolchain and participate in the timed DR rehearsal; agree RPO/RTO/retention and approve recovery policy (Issue #199 / PR #297).
- Provide qualified pharmacist/staff acceptance and real printer/device checks.
- Provide clinical approval before activating pediatric dosing protocols or local ICD-10 mappings.

No Production migration or release is implied by green CI, a merged code PR, or a READY Vercel deployment.
