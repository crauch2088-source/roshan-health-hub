# Roshan Health Hub — Master Plan

**Current evidence snapshot:** `docs/PROJECT_STATE.md` (2026-12-05 reconciliation, main `e6871247`, QA Phase 61D applied; DR and dependency-audit blockers refreshed).  
**Implementation source of truth:** `main` at `e6871247accedb70516d7ff4b358f088bd45c4f6` (latest documentation-only PR #313). The last application/SQL/test mainline is `73d7dc417d6713dab1f7482d1279bbfb8e60ed0e`. Production application deployment is `db319c84da6cb3df9a878cce8814f08bd987cda6` (PR #306); later PRs #305/#307 are DB/test/manifest changes and PRs #308/#309 are documentation-only.  
**Historical plans:** `docs/archive/MASTER_PLAN_HISTORY.md` and dated review documents. Older status claims are historical unless reconfirmed in the current snapshot.

## Mission and release definition

Deliver a safe, low-cost, bilingual, multi-branch clinic system for real operation. Engineering completion, technical verification, independent review, clinical approval, operational acceptance and Production release are separate states. Do not convert one into another or report a single percentage that hides owner gates.

## Non-waivable operating rules

1. Preserve patient safety, branch isolation, least privilege, auditability, financial integrity and recoverability.
2. No real patient data in QA fixtures. Use synthetic identities and rollback-only PostgreSQL integration fixtures.
3. No force-push, rebase, amend or deletion of published history. Use atomic commits per logical task and expected-head updates.
4. Do not weaken tests, skip substantive assertions, edit migration ledgers, replay QA wholesale into Production, or grant browser roles direct access to private helpers.
5. No clinical protocol activation, local coding-policy adoption or staff acceptance without documented qualified human sign-off.
6. No Production DDL/DML until exact source/ledger provenance, independent SQL/security review, backup/restore preflight, migration ordering, rollback plan and post-change read-back all pass.
7. Documentation-, SQL- and test-only changes must avoid frontend builds where repository path filters permit. Do not trigger unnecessary Vercel builds or paid services.
8. Keep owner-only tasks visible, but continue independent engineering work while they are pending.

## Critical path

### Gate A — source, provenance and security

- PR #250 is merged; Phase 61C is present in `main` and applied in QA, not Production.
- PR #305 merged the Phase 55B helper ACL/policy correction and Phase 61 QA source-parity tests. QA has Phase 55B; Production does not. Independent review and controlled Production rollout remain open. PR #300/#301 are closed as superseded by #305.
- Verify Production's actual function owners, signatures, SECURITY DEFINER/search_path, EXECUTE ACLs, private-schema USAGE, RLS policies and trusted callers. The current Production helper ACL and dispense-wrapper exposure remain stop-ship findings.
- Review the five live Production Security Advisor categories without blanket-revoking RPCs: private no-policy tables are intentionally private; `setup_required()` is a boolean-only bootstrap RPC; all 26 authenticated-callable SECURITY DEFINER functions have empty fixed search_path but still need per-function branch/role review; `pg_trgm` schema placement needs dependency review; leaked-password protection remains disabled in Supabase Auth and needs an owner setting change plus login/signup verification.
- Reconcile the full ordered chain from live migration ledgers and the manifest. Never assume that version order alone proves dependencies.

### Gate B — pharmacy and inventory integrity

- Complete independent review and QA acceptance for PR #293 Phase 62: pre-handover cancellation, post-handover returns, quarantine, compensation, exact idempotency payloads, unknown/expired batch handling, historical price snapshots, branch isolation, immutable audit records and no-side-effect failure paths.
- Reconcile PR #294 Phase 63 inventory ledger controls with Phase 62 and medicine identity. Verify historical stock-ledger baseline before any application; do not invent historical movements.
- Resolve PR #210 medicine identity, pack size, base/dispense units, conversion, GTIN/barcode and duplicate safeguards. Physical pack attestation is not proof of product identity.
- The pharmacist-to-prescriber correction workflow and Phase 61D index/test hardening are merged; Phase 61D is applied to QA. Keep dispensing fail-closed; Issue #217 remains open until real pharmacist/prescriber RTL/LTR browser/mobile acceptance.

### Gate C — clinical and finance correctness

- PR #292 pediatric dose/concentration/route governance: verify unknown DOB, missing/implausible weight, persisted mg-to-mL calculation, route/formulation, maximum dose, rounding and prescriber approval. No protocol activation without clinician sign-off.
- PR #291 ICD-10: verify source/version/licensing, Arabic/English terminology and local coding rules. No fuzzy auto-diagnosis or local adoption without clinician approval.
- PR #280 payment retries: verify immutable payment identity, exact SDG precision, idempotency, reversals, role scope, receipt provenance and reconciliation.
- PR #258 printing: verify persisted patient-facing instructions, privacy, Arabic/English layout and failure/retry behavior; physical A4/thermal output remains an owner/staff gate.

### Gate D — QA, reliability and governance

- Reconcile PR #296 QA-only fixes against current `main`; resolve stale ancestry/mergeability and run integrated synthetic QA for registration, branch-scoped visits, expenses, pharmacy, finance and localization.
- PR #306 merged liveness and explicitly Supabase-Auth-only readiness endpoints; live Production checks passed. The telemetry dispatcher from #290 was not merged because no approved sink/data-egress policy exists.
- PR #307 merged Phase 61D FK indexes and stronger full-row no-side-effect tests; 5/5 exact-head workflows passed. Phase 61D is applied in QA as `20261129102050`; QA Performance Advisor now reports zero unindexed-FK findings. PR #269/#287 are closed as superseded.
- PR #254 Repomix snapshots and PR #256 CI path routing remain optional engineering work; preserve fork/workflow trust boundaries and all security/database jobs.
- Treat PR #298 as a low-risk CI minor update; treat PR #157 major dependency changes as a separate compatibility/security review. PR #288 is optional tooling, not a runtime dependency.

### Gate E — disaster recovery and controlled Production release

- Complete Issue #199 / PR #297: latest successful encrypted Production backup is 2026-11-26 (run #31); the 78h55m interval exceeded the approved 24-hour RPO. Owner-side age decryption/restore, measured RTO, Storage object-byte recovery, Vault/secrets, control-plane reconstruction and timed independent rehearsal remain open. The manual dispatch was blocked by platform safety; no new backup was started.
- Main branch protection is partially enabled: PR required, force-push/deletion blocked, linear history and conversation resolution required, admin enforcement on. Issue #253 remains open because there is no independent reviewer, no required approval and no always-running required CI context.
- Only after Gates A–E pass: execute the verified migration sequence in a maintenance window, run post-change read-only ACL/RLS/function checks, synthetic smoke tests, rollback verification and owner/staff acceptance.

## Completion vocabulary

Use these labels independently for each work item:

- **Planned** — not implemented.
- **Implemented** — code/schema candidate exists.
- **Technically tested** — exact-head tests passed in the stated environment.
- **Evidence verified** — live read-only evidence or reproducible artifact confirms the claim.
- **Independently reviewed** — separate qualified reviewer recorded approval.
- **Clinically approved** — qualified clinician explicitly approved the clinical policy.
- **Operationally accepted** — staff/device/UAT evidence recorded.
- **Production applied** — exact migration/deployment applied and read back in Production.
- **Blocked** — exact missing evidence/action and owner are named.

Open PRs, green historical CI, candidate migrations, route existence and successful preview deployments do not count as Production completion.

## Current owner gates

See the owner-only section in `docs/PROJECT_STATE.md`. Do not repeatedly interrupt unrelated work to ask for the same credentials, physical device, clinical sign-off or branch-protection action.


### Live release-gate reconciliation — 2026-11-29

- `main`: `73d7dc417d6713dab1f7482d1279bbfb8e60ed0e`; Production application: `db319c84da6cb3df9a878cce8814f08bd987cda6`.
- QA: 33 migration records, latest `20261129102050`; Phase 61D applied and all seven correction-workflow FK indexes verified. Performance Advisor reports zero unindexed-FK findings.
- Production: 129 migration records, latest `20261102232941`; no Phase 55/55B/57/57B/61/61B/61C chain or correction workflow tables. No Production DDL was performed in this campaign.
- Health endpoints are deployed and live-tested; readiness is Auth-only, not a database health assertion.
- Main branch protection is partially active; Issue #253 remains open for independent reviewer and required CI gate.
- Do not advance Production until independent security review, fresh backup/restore, exact migration ordering, staff acceptance and rollback/read-back gates are complete.


### Live release-gate reconciliation — 2026-12-05

- `main` is `e6871247`; the last application/SQL/test mainline remains `73d7dc41`; Production app deployment remains `db319c84`.
- PR #263's medicine-catalogue independent review report is merged and says CHANGES REQUIRED; PR #210 remains Draft. PR #313's refreshed DR runbook is merged. PR #311 and #312 are refreshed CI/tooling candidates on current main; their specialized workflows passed, but both general CI runs are blocked by the existing full dependency audit findings (9 total; 1 critical, 1 high, 7 moderate). Production-only dependency audit remains clean.
- PR #254/#256/#297 are closed as superseded by #312/#311/#313. Current open PR inventory is recorded in `docs/PROJECT_STATE.md`.
- The latest successful Production backup is 2026-11-26 (run `45764308295`); as of 2026-12-05 the 24-hour RPO is breached by more than nine days. The 2026-11-29 Termux restore attempt passed decryption/archive/TOC/schema export but failed independent restore because `supabase_vault` was unavailable. The earlier 2026-11-22 independent restore remains valid only for that snapshot. DR remains OPEN.
- No Production DDL/DML, Auth/ACL/RLS change, Vercel promotion, hosted restore or clinical/financial data write occurred in this campaign. Production remains NO-GO for real clinical/financial operation.
