# Roshan Health Hub — Task Registry

**Last reconciled:** 2026-11-29 against `main` `7c2cfee0dbd55ae1333c5af8cc1598294ecdfe06`, live open PRs/issues, exact-head workflows and read-only Production/QA evidence.

## P0 — stop-ship security and release integrity

| Item | Current state | Next action / gate |
|---|---|---|
| PR #250 — pharmacist-only atomic dispense | Merged to main as `50c24eab`; Phase 61C is applied in QA but not Production | Independent second-person SQL/security review; verify ordered Production prerequisites and DR before any Production migration |
| Issue #218 / PR #300 — Phase 55B private-helper ACL | PR #260 closed unmerged; #300 is open/non-Draft at `af26d4b0`, 6/6 workflows pass; Phase 55B is present in QA, not Production | Independently review every caller, owner, schema USAGE, EXECUTE ACL and replacement RLS policy; controlled Production rollout only after recovery gates |
| Issue #253 — protect main | Live GitHub branch read: `protected=false`, required checks off | Owner-level ruleset/branch-protection action and viable independent reviewer; do not self-approve or lock out the sole maintainer |
| Issue #199 / PR #297 — backup/restore/DR | PR #297 open/Draft at `3f224e25`; evidence workflow passed; database restore evidence exists but full DR remains open | Accept RPO/RTO/retention/cadence; timed independent rehearsal; Storage object bytes, Vault/secrets and control-plane recovery; local decryption/toolchain and owner acceptance |

## P1 — release prerequisites and core workflows

| Item | Current state | Next action / gate |
|---|---|---|
| PR #301 — Phase 61 QA source parity | Open/non-Draft at `93233d87`, 8/8 workflows pass; literal-aware normalizer; six QA migration source hashes match | Independent source/provenance review; merge only after review and current ancestry check |
| PR #293 — Phase 62 pharmacy lifecycle | Open/Draft at `dc7e101a`, 8/8 workflows pass, including PostgreSQL 17 integration and two-session concurrency | Independent SQL/security review; synthetic authenticated pharmacist QA acceptance; verify finance compensation and physical workflow |
| PR #294 — Phase 63 inventory ledger | Open/Draft at `88417c6d`; configured workflows pass, including PostgreSQL 17 and two-session concurrency; old base `79d81f08` | Sync with main; strengthen deterministic lock-wait evidence; verify historical stock-ledger baseline; independent SQL review |
| PR #296 — QA operational blockers | Open/Draft at `e8e1c961`; exact-head 8/8 workflows passed; base `3bc317b0`, GitHub currently reports mergeable false | Reconcile conflicts/ancestry with current main; integrated QA acceptance for branch RLS, duplicates, expenses, localization and pharmacy flows |
| PR #210 / #263 — medicine identity and catalogue review | Open; physical pack/base-unit/GTIN/duplicate identity gaps remain | No bulk inference; preserve historical identity; explicit pharmacist pack inspection and catalogue acceptance |
| PR #292 — pediatric prescribing safety | Open; exact-head workflows previously 8/8 | Unknown DOB/weight fail-closed behavior, persisted dose/concentration calculation, route/formulation review and qualified clinician approval |
| PR #291 — ICD-10 validation | Open; exact-head workflows previously 8/8 | Versioned source/licensing, local coding rules and clinician-approved mapping; no fuzzy auto-diagnosis |
| PR #280 — invoice payment retry idempotency | Open; exact-head workflows previously 9/9 | Financial integrity review: immutable payment identity, exact SDG precision, reversals, roles and receipt provenance |
| PR #258 — saved prescription/document printing | Open; exact-head workflows previously 9/9 | Refresh manifest provenance; verify persisted instructions and physical A4/thermal/mobile output |

## P2 — reliability and engineering efficiency

- PR #290: PHI-safe liveness/readiness and telemetry; review output allowlist and ensure no PHI leakage.
- PR #287: Phase 61 correction-workflow indexes; confirm query-plan benefit and migration dependencies.
- PR #269: correction workflow no-side-effect tests; independent security review remains separate.
- PR #254: Repomix/context snapshots; review fork/workflow_run trust boundaries, secret scanning and artifact data minimization.
- PR #256: CI path routing; preserve all protected database/security jobs and exact-head required checks.
- PR #157: npm major updates; separate compatibility/security review, no blanket merge.
- PR #288: optional Antigravity CLI documentation; not a runtime dependency or release gate.

## Open issue register

- #199 — encrypted backup, restore and full DR acceptance.
- #217 — auditable pharmacist-to-prescriber correction workflow; keep dispensing fail-closed.
- #218 — Production private-helper EXECUTE ACL gap; close only after exact ACL/call-chain evidence and authorized rollout.
- #253 — main branch protection and required checks; owner-level action.

## Closed/superseded records

- PR #250 merged to main on 2026-11-25; do not continue listing it as open.
- PR #260 closed unmerged; PR #300 is the active Phase 55B ACL correction.
- PR #299 merged documentation cleanup on 2026-11-25; its 2026-11-25 snapshot is historical and is superseded by the 2026-11-29 live snapshot.
- PR #298 merged on 2026-11-29 after main synchronization and 2/2 exact-head CI; Vercel skipped Production deployment because the merge changed only a CI workflow file.
- PR #302 merged on 2026-11-29 as d4acad9e; documentation-only state/plan/registry refresh, no runtime or database changes.
- PR #303 merged on 2026-11-29 as 7c2cfee0; documentation-only post-merge state correction, no runtime or database changes.
- Do not merge stale report PRs or import outdated SHAs/status claims.

## Deduplication and completion rules

1. One authoritative current status per task; historical reports remain preserved but do not override live evidence.
2. Distinguish code merged, QA applied, Production applied, clinically approved and operationally accepted.
3. A green CI run is evidence only for the exact commit and jobs that actually executed. Skipped jobs are not passes.
4. Do not infer missing product/medicine identity, historical prices, stock movements, clinical values or migration history.
5. No Production mutation until security review, provenance, recovery, ordering and read-back gates are all satisfied.
