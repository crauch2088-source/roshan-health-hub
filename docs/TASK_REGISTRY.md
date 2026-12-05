# Roshan Health Hub — Task Registry

**Last reconciled:** 2026-12-05 against `main` `f7272f9038df2bf4b82cd685fdd65ae583c714f2` (PR #314 docs-only), live PR/workflow inventory and backup-runner workflow history.

## P0 — Production security and recovery gates

| Item | Current state | Next action / gate |
|---|---|---|
| Issue #218 — Production private-helper ACL gap | PR #305 merged Phase 55B correction and Phase 61 QA-source parity tests; QA has Phase 55B (`20261125225912`), Production remains unchanged. Security Advisor: 26 authenticated-callable SECURITY DEFINER RPCs (all empty fixed search_path), 1 boolean-only anon bootstrap RPC, 2 private no-policy tables, `pg_trgm` in public and leaked-password protection disabled | Independent per-function branch/role/call-chain review; resolve direct helper/dispense ACL exposure; owner enables leaked-password protection and verifies signup/login; reconcile migrations, fresh backup/restore, authorized Production rollout and post-change ACL read-back |
| Issue #199 / PR #297 — encrypted backup and DR | Latest successful encrypted Production backup is runner #31 on 2026-11-26; 78h55m gap exceeded 24h RPO; owner-side age decrypt/restore and measured RTO remain unverified | Run a fresh encrypted backup, verify Drive read-back/checksum, owner-side decryption, isolated PG17 restore, RPO/RTO/retention, Storage bytes, Vault/secrets and control-plane recovery. Manual dispatch from this interface was blocked by platform safety; no alternate route attempted |
| Issue #253 — branch protection | `main` now requires PRs; force push/deletion disabled; linear history, conversation resolution and admin enforcement enabled | Add a real independent reviewer and a lightweight always-running required CI gate; approvals/check contexts remain unset to avoid single-owner lockout |

## P1 — Clinical, pharmacy and finance workflows

| Item | Current state | Next action / gate |
|---|---|---|
| Issue #217 — pharmacist-to-prescriber correction | Engineering workflow, Phase 61C and Phase 61D tests/indexes merged; Phase 61D applied to QA; fail-closed dispense preserved | Real pharmacist and prescriber acceptance on browser/mobile in RTL and LTR; confirm request/resolve/reissue UX and audit history |
| PR #293 — Phase 62 pharmacy lifecycle | Open/Draft; exact-head PostgreSQL 17 and concurrency workflows previously passed | Independent SQL/security review; authenticated pharmacist QA acceptance for pre-handover cancellation, post-handover quarantine/return and immutable compensation |
| PR #294 — Phase 63 inventory ledger | Open/Draft, stale base | Rebase; deterministic lock-wait proof; historical stock-ledger baseline and no invented movements; independent review and pharmacist acceptance |
| PR #210 / #263 — medicine identity/catalogue | Open; product identity, pack size, base-unit/dispense conversion and GTIN evidence incomplete | Explicit physical pack attestation by pharmacist; no bulk inference or fuzzy identity matching |
| PR #292 — pediatric dose governance | Open; code/test candidate only | Clinician review of unknown DOB/weight, concentration, route/formulation, max dose, rounding and approval; no protocol activation before sign-off |
| PR #291 — ICD-10 validation | Open; dataset-backed scaffolding only | Verify source/version/licensing, Arabic/English terminology and local coding rules; clinician approval; no fuzzy auto-diagnosis |
| PR #280 — payment retry idempotency | Open; finance-affecting candidate | Independent financial integrity review: immutable payment identity, exact SDG precision, reversals, role scope, receipt provenance and reconciliation |
| PR #258 — prescription/document printing | Open; persisted-print candidate | Privacy/layout review and real A4/thermal/mobile printer acceptance |
| PR #296 — QA operational blockers | Open/Draft, stale base; exact-head 8/8 workflows passed; QA-only operational fixes already applied | Reconcile current main and ensure app/RPC backward compatibility before merge/deploy; synthetic QA for branch RLS, duplicates, expenses, pharmacy and localization |

## P2 — Engineering and maintenance

| PR | Current state / gate |
|---|---|
| #254 Repomix snapshots | Open/Draft; optional artifact automation; review token/fork trust boundaries and artifact minimization |
| #256 CI path routing | Open; preserve security/database jobs and exact-head checks; avoid making required contexts permanently pending |
| #288 Antigravity CLI docs | Open; optional tooling only, not a runtime dependency |
| #157 npm major updates | Open; separate compatibility/security review; no blanket upgrade |
| #263 catalogue review report | Open; review evidence only, not product identity approval |

## Merged work in this campaign

- PR #305 — Phase 55B private-helper ACL correction + Phase 61 QA source-parity test; 9/9 exact-head workflows passed. No hosted DB migration from the merge.
- PR #306 — liveness and explicitly Supabase-Auth-only readiness endpoints; deployed to Production and live-tested. No telemetry egress or database change.
- PR #307 — Phase 61D FK indexes, catalog assertions, full-row correction no-side-effect snapshots, Phase 57/57B guards and canonical Phase 49/50/61/61B/61C/61D replay; 5/5 exact-head workflows passed. Phase 61D applied to QA as `20261129102050`; QA unindexed-FK advisor findings now zero.
- Earlier merged: #250, #298, #299, #302, #303, #304, #308 and #309 (documentation-only).

## Closed/superseded PRs

- #260 superseded by #300/#305.
- #269 and #287 superseded by #307.
- #290 closed after health probes were isolated into #306; telemetry remains deferred pending an approved endpoint and data-egress policy.
- #300 and #301 superseded by #305.

## Open issue register

- #199 — backup freshness, owner-side decryption, full DR and RPO/RTO acceptance.
- #217 — real pharmacist/prescriber RTL/LTR browser/mobile acceptance; keep dispense fail-closed.
- #218 — Production Phase 55/55B and dependent dispensing ACL chain; no Production DDL yet.
- #253 — independent reviewer and required CI gate; branch protection is partial.

## Completion rules

1. Distinguish source merged, QA applied, Production applied, clinically approved and operationally accepted.
2. A green workflow proves only the exact commit and jobs that actually ran; skipped jobs are not passes.
3. Do not infer medicine identity, historical prices, stock movements, clinical values or migration history.
4. No Production mutation until independent security review, source/ledger provenance, fresh backup/restore, migration ordering, rollback and read-back gates pass.
5. Physical printing, staff UAT and clinical policy approval require real qualified humans; do not mark them complete from CI.


## 2026-12-05 live task updates

### New/reconciled engineering tasks

| Item | Current state | Next action / gate |
|---|---|---|
| PR #311 — CI path routing refresh | Current-main refresh of PR #256. Six specialized workflows passed; general CI blocked by the pre-existing full dependency audit (not by the workflow changes). | Resolve current-main dependency audit findings; then require fresh exact-head CI before merge. |
| PR #312 — sanitized Repomix context snapshot | Current-main refresh of PR #254. Six specialized workflows passed; general CI blocked by the same dependency audit. Main-only/read-only metadata snapshot and secret-conscious Repomix exclusions are included. | Confirm exact-head CI, artifact contents and workflow security before merge. |
| PR #157 — npm major updates / dependency audit | Current-main full dependency tree reports 9 vulnerabilities: 7 moderate, 1 high, 1 critical. Production-only audit reports zero. | Resolve `cross-spawn` critical, `ws` high and nested `minimatch` moderate with smallest compatible updates; run exact-head compatibility/typecheck/lint/build. Do not use blanket major updates as an audit workaround. |
| PR #263 — medicine catalogue independent review | Merged as a historical review report; verdict CHANGES REQUIRED. | Keep #210 Draft until identity/history/pack semantics, PG17 exact-head validation, independent SQL/security review and pharmacist acceptance are complete. |
| PR #313 — DR evidence refresh | Merged; public Drive URLs/file IDs and Vercel project/team identifiers omitted. | Continue DR remediation; do not close the gate based on archive inspection. |

### P0 disaster-recovery status

- Latest successful Production backup: 2026-11-26, runner workflow `45764308295`; no newer successful backup in latest 10 runs checked 2026-12-05. The owner-approved 24-hour RPO is breached by more than nine days.
- 2026-11-29 Termux: local decryption/archive integrity/TOC/schema-only export passed; custom dump PostgreSQL 17.6, 1,799 TOC entries; `pg_restore` 18.7. Independent restore failed due to missing `supabase_vault` extension/control file. No complete restore, row-count/catalog parity or RTO was established.
- Prior 2026-11-22 independent PG17 restore remains PASS for that snapshot only. Hosted restore, control-plane, Storage/Vault and timed RTO remain open. No Production/QA changes.

### Superseded PRs

- #254 closed; replaced by #312.
- #256 closed; replaced by #311.
- #297 closed; replaced by #313.

