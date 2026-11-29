# Roshan Health Hub — Master Plan

**Current evidence snapshot:** `docs/PROJECT_STATE.md` (2026-11-29 post-merge reconciliation, including PR #303).  
**Implementation source of truth:** `main`; last application-code baseline `50c24eabc840c4171f12617a139b57b1ba3375b0`. Later commits `40b1b216` (CI-only), `d4acad9e` (docs-only) and `7c2cfee0` (docs-only) do not change the runtime application.  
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

- PR #250 is merged to `main`; Phase 61C code is present, and QA has applied Phase 61C. Production has not.
- Complete PR #301's literal-aware QA source parity and PR #300's Phase 55B helper ACL/policy correction through independent review. PR #260 is closed unmerged and superseded by #300.
- Verify Production's actual function owners, signatures, SECURITY DEFINER/search_path, EXECUTE ACLs, private-schema USAGE, RLS policies and trusted callers. The current Production helper ACL and dispense-wrapper exposure remain stop-ship findings.
- Reconcile the full ordered chain from live migration ledgers and the manifest. Never assume that version order alone proves dependencies.

### Gate B — pharmacy and inventory integrity

- Complete independent review and QA acceptance for PR #293 Phase 62: pre-handover cancellation, post-handover returns, quarantine, compensation, exact idempotency payloads, unknown/expired batch handling, historical price snapshots, branch isolation, immutable audit records and no-side-effect failure paths.
- Reconcile PR #294 Phase 63 inventory ledger controls with Phase 62 and medicine identity. Verify historical stock-ledger baseline before any application; do not invent historical movements.
- Resolve PR #210 medicine identity, pack size, base/dispense units, conversion, GTIN/barcode and duplicate safeguards. Physical pack attestation is not proof of product identity.
- Keep the pharmacist-to-prescriber correction workflow fail-closed; Issue #217 remains open until an auditable clarification path is accepted.

### Gate C — clinical and finance correctness

- PR #292 pediatric dose/concentration/route governance: verify unknown DOB, missing/implausible weight, persisted mg-to-mL calculation, route/formulation, maximum dose, rounding and prescriber approval. No protocol activation without clinician sign-off.
- PR #291 ICD-10: verify source/version/licensing, Arabic/English terminology and local coding rules. No fuzzy auto-diagnosis or local adoption without clinician approval.
- PR #280 payment retries: verify immutable payment identity, exact SDG precision, idempotency, reversals, role scope, receipt provenance and reconciliation.
- PR #258 printing: verify persisted patient-facing instructions, privacy, Arabic/English layout and failure/retry behavior; physical A4/thermal output remains an owner/staff gate.

### Gate D — QA, reliability and governance

- Reconcile PR #296 QA-only fixes against current `main`; resolve stale ancestry/mergeability and run integrated synthetic QA for registration, branch-scoped visits, expenses, pharmacy, finance and localization.
- Review PR #290 PHI-safe liveness/readiness allowlist, PR #287 indexes/query plans, PR #269 no-side-effect coverage, PR #254 Repomix fork/workflow trust boundaries and token minimization, and PR #256 CI path routing. Keep security/database jobs protected.
- Treat PR #298 as a low-risk CI minor update; treat PR #157 major dependency changes as a separate compatibility/security review. PR #288 is optional tooling, not a runtime dependency.

### Gate E — disaster recovery and controlled Production release

- Complete Issue #199 / PR #297: encrypted backup freshness, independent restore, integrity checks, Storage object-byte recovery, Vault/secrets, control-plane reconstruction, accepted RPO/RTO/retention/cadence and timed independent rehearsal.
- Resolve Issue #253 branch protection and independent-reviewer availability.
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
