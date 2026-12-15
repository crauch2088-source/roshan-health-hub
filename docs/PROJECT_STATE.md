# Roshan Health Hub — Live Project State

**Snapshot date:** 2026-12-15  
**Main HEAD at this reconciliation:** `a4ffbcf07edf3f4cbced2e73202981a2296e61c8` (PR #318, documentation-only correction). The last application/SQL/test mainline is `73d7dc417d6713dab1f7482d1279bbfb8e60ed0e`.  
**Production application commit:** `db319c84da6cb3df9a878cce8814f08bd987cda6`  
**Last application/SQL/test mainline:** `73d7dc417d6713dab1f7482d1279bbfb8e60ed0e`. **Evidence:** live GitHub PR/workflow/branch-protection reads through 2026-12-05; read-only backup-runner workflow inventory; owner-provided Termux restore results; prior read-only Vercel and Supabase evidence..

## Current disposition

- The application is deployed and serving. Vercel Production is **READY / PROMOTED** from `db319c84` (PR #306). `GET /api/health` returned `alive`; `GET /api/ready` returned `ready` with `checks.supabaseAuth=ok`. The latter checks **Supabase Auth only**, not PostgREST or database readiness.
- `main` is protected against direct pushes, force pushes and deletion; PRs are required; linear history and conversation resolution are enforced; stale approvals are dismissed. Admin enforcement is enabled. There are **zero required approvals and no required status-check contexts** because the repository has one owner and docs-only PRs do not consistently trigger the same CI contexts. Issue #253 remains partially open.
- PR #305 merged the Phase 55B ACL correction and Phase 61 QA-source parity tests. PR #306 merged liveness/Auth-readiness endpoints. PR #307 merged Phase 61D indexes and stronger PostgreSQL 17 correction/no-side-effect coverage.
- Phase 61D was applied to **QA only** as migration `20261129102050 / phase61d_correction_workflow_fk_indexes`. All seven previously unindexed correction-workflow FK columns now have valid indexes; QA Performance Advisor reports zero unindexed-FK findings. Both correction tables have zero live rows; no patient/business data was changed.
- No Production DDL, DML, ACL/RLS migration or business-data write was performed. Production still does not contain the Phase 55/55B, 57/57B or Phase 61/61B/61C/61D chain; it does not yet contain the correction workflow tables.

## Live database state

| Measure | Production | QA |
|---|---:|---:|
| PostgreSQL | 17.6 | 17.11 |
| Migration records | 129 | 33 |
| Latest migration | `20261102232941` | `20261129102050` |
| Phase 55B | Not applied | `20261125225912` |
| Phase 57 / 57B | Not applied | `20261104065852` / `20261111215510` |
| Phase 61 / 61B / 61C | Not applied | `20261111223309` / `20261113232719` / `20261125220954` |
| Phase 61D indexes | No correction tables | `20261129102050` applied |

QA also has the Phase 55 clinical-parent guard (`20261103155227`). Phase 62 and Phase 63 remain candidate-only. The migration ledgers are environment-specific; do not replay QA history wholesale into Production or edit ledger rows to manufacture parity.

### Production security blockers

- `authenticated` has `USAGE` on `private`. `private.app_has_claim_branch(uuid)` and trigger-only `private.sync_user_role_text()` retain default/PUBLIC EXECUTE ACLs. Because the schema is reachable, authenticated can directly invoke `app_has_claim_branch`; `sync_user_role_text` is not directly callable as an ordinary function but still has an unnecessarily broad ACL. `anon` lacks private-schema USAGE.
- `public.fn_dispense_prescription_with_invoice` and `public.atomic_pharmacy_dispense` remain executable by `authenticated` and `authenticator`; QA's hardened public entry points are limited to authenticated and require the canonical pharmacist boundary.
- Production does not have the Phase 55/55B ACL repair or Phase 57 → 57B → 61 → 61B → 61C dispensing chain. Production migration ordering, source/ledger provenance, independent security review, fresh backup/restore and post-change read-back remain stop-ship gates.

### Production Security Advisor — 2026-11-29

The live Production Security Advisor reports five lint categories; they are not five equivalent exploitable defects:

- Two private pharmacy idempotency tables have RLS enabled without policies. They are in the `private` schema and intentionally have no browser-role policies; do not add permissive policies to silence the lint.
- `pg_trgm` is installed in `public`. Moving it requires extension/operator/index dependency review, not a blind schema move.
- `public.setup_required()` is callable by anon/authenticated as SECURITY DEFINER. Its definition has an empty fixed search_path and returns only the boolean from `private.setup_required()` for bootstrap routing; treat this as a minimal intentional disclosure and preserve the empty search_path.
- 26 authenticated-callable SECURITY DEFINER RPCs are reported. Read-only catalog inspection found all 26 owned by postgres and configured with an empty fixed search_path; 24 directly contain an auth/permission gate, `complete_visit_atomic()` delegates to guarded `complete_clinical_visit_and_bill()`, and `setup_required()` is the boolean-only exception. This static screen does not replace independent per-function branch/role/call-chain review. The direct private-helper invocation and public dispensing wrapper exposure remain stop-ship findings.
- Supabase Auth leaked-password protection is disabled. No Auth-configuration control is exposed through the connected database tools; enable it in the Auth settings after confirming plan/impact, then test signup/password-change behavior. No Auth setting was changed in this campaign.

### QA improvements verified

- Phase 55B is applied and the corresponding private helpers have owner-only ACLs in QA.
- Phase 61 source parity is checked against QA-applied statement hashes for the tracked migration subset; this is not proof of Production parity.
- Phase 61D added indexes for `replacement_prescription_id`, `corrected_item_id`, `patient_id`, `requested_by`, `resolved_by`, `visit_id` and correction-event `actor_id`. Read-only catalog verification confirms all are valid/ready; the advisor's unindexed-FK finding count fell from seven to zero.
- PR #307's disposable PostgreSQL 17 workflow replays Phase 49/50 prerequisites, Phase 57/57B guards, Phase 61/61B/61C and Phase 61D; verifies 61C/61D idempotence; tests full-row no-side-effect snapshots across medicines, inventory, stock movements, invoices, invoice items, payments and cashbox; and exercises concurrent correction and dispense races. All five exact-head workflows passed.

## Backup and disaster recovery

- Latest successful encrypted Production backup remains backup-runner workflow #31, run `45764308295` on 2026-11-26. Its local PostgreSQL 17 restore rehearsal, encryption, ciphertext upload, dated private Drive read-back and checksum matched.
- The recorded 78h55m interval between the 2026-11-22 and 2026-11-26 verified copies exceeded the approved 24-hour RPO. No later successful run is present in the latest 10-run history.
- The owner-side age decryption/restore and measured end-to-end RTO remain unverified. Storage-object-byte, Vault/secrets and control-plane reconstruction remain separate gaps.
- The authorized manual workflow dispatch was blocked by the platform safety layer before dispatch; no new backup run started and no Production data was exported. No alternate path was attempted.
- Issue #199 / PR #297 remains open.

## Open pull requests — 14

| PR | Current gate |
|---|---|
| #293 | Phase 62 pharmacy lifecycle; independent SQL/security review and authenticated pharmacist QA acceptance |
| #294 | Phase 63 inventory ledger; sync old base, verify historical stock baseline and independent review |
| #297 | Backup/DR evidence; fresh backup, owner-side decrypt/restore, RPO/RTO and full DR acceptance |
| #296 | QA operational blockers; Draft/stale base; reconcile and prove backward compatibility before merge/deploy |
| #210 | Medicine identity, pack size/base-unit/GTIN attestation; pharmacist inspection required |
| #291 | ICD-10 validation; version/licensing/local coding and clinician approval |
| #292 | Pediatric dose/concentration/route governance; clinician approval required |
| #254 | Repomix snapshots; optional engineering automation, workflow/trust review |
| #258 | Prescription/document printing; persisted instruction and physical A4/thermal/mobile acceptance |
| #256 | CI path routing; preserve protected security/database coverage |
| #288 | Optional Antigravity CLI documentation; not a runtime dependency |
| #280 | Invoice-payment retry idempotency; financial integrity review and reconciliation |
| #263 | Medicine-catalogue review report; preserve as review evidence, not identity approval |
| #157 | npm major updates; separate compatibility/security review |

## Open issues — 4

- #199 — encrypted backup, restore and full DR acceptance.
- #217 — correction workflow engineering is substantially complete; real pharmacist/prescriber RTL/LTR browser/mobile acceptance remains open. Dispensing remains fail-closed.
- #218 — Production private-helper EXECUTE ACL gap; Phase 55B code is merged and QA has the migration, but Production remains unchanged.
- #253 — main branch protection partially enabled; independent reviewer and a lightweight always-running required PR gate remain unresolved.

## Merged and superseded work

- Merged: #250, #298, #299, #302, #303, #304, #305, #306, #307, #308 and #309. #308/#309 are documentation-only.
- #305: Phase 55B ACL correction + Phase 61 QA source-parity tests; 9/9 exact-head workflows passed. No hosted migration was performed by the merge.
- #306: liveness and explicitly Auth-only readiness endpoints; deployed to Production and checked live. No telemetry egress or database change.
- #307: Phase 61D index migration + full-row no-side-effect and canonical replay coverage; 5/5 exact-head workflows passed; Phase 61D then applied to QA only.
- Closed as superseded: #260, #269, #287, #290, #300 and #301. The telemetry dispatcher from #290 was not merged or wired because no approved telemetry endpoint/data-egress policy exists.

## Release gates still open

1. Independent second-person SQL/security review of Production ACLs, SECURITY DEFINER owners/search paths, grants, RLS and the full migration dependency chain.
2. Fresh encrypted Production backup, owner-side decryption, isolated PostgreSQL 17 restore, integrity read-back and measured RTO before any Production DDL.
3. Controlled Production migration plan with exact source/ledger provenance, ordered Phase 55/55B and 57/57B/61/61B/61C prerequisites, rollback and post-change read-back.
4. Real pharmacist/prescriber QA acceptance of correction, dispense, cancellation, return/quarantine, inventory and billing flows.
5. Physical printer acceptance (A4/thermal/mobile), clinical protocol approval, ICD-10 local adoption and finance reconciliation.
6. Independent reviewer availability and a required CI gate that works for docs-only and code PRs without triggering unnecessary Vercel builds.

**No green CI, QA-only migration, Auth health response or READY Vercel deployment constitutes Production clinical/operational acceptance.**


## Live reconciliation — 2026-12-05

### Mainline and PR disposition

- Current `main`: `f7272f9038df2bf4b82cd685fdd65ae583c714f2`; this is documentation-only after the last application/SQL/test baseline `73d7dc417d6713dab1f7482d1279bbfb8e60ed0e`. Production application remains `db319c84da6cb3df9a878cce8814f08bd987cda6`.
- PR #263 merged as a historical independent review report for medicine catalogue Phase 60. Its verdict is CHANGES REQUIRED; PR #210 remains Draft and must not be merged until identity/pack/history gaps, exact-head PG17 tests, independent SQL/security review and pharmacist acceptance are complete.
- PR #313 merged the refreshed DR runbook/session record. Public documentation no longer exposes private Google Drive URLs/file IDs or Vercel project/team identifiers.
- PRs #254 and #256 were closed as superseded by refreshed PRs #312 and #311 respectively. PR #297 was closed as superseded by #313.
- Current open PR inventory (12): #311 CI path routing refresh; #312 sanitized Repomix snapshot; #296 QA operational blockers; #294 Phase 63 inventory ledger; #293 Phase 62 pharmacy lifecycle; #292 pediatric safety governance; #291 ICD-10 validation; #288 optional Antigravity CLI documentation; #280 invoice-payment idempotency; #258 prescription/document printing; #210 medicine catalogue identity; #157 npm major dependency updates.

### Current CI/security finding

- PR #311 exact head `5074cc82d232143f4361f3486db16fec19e6c0fb`: six specialized workflows passed; general CI failed in the blocking full dependency audit before unit tests/typecheck/lint/build. PR #312 exact head `8d49449460e7306daffe566b9b9afc77cc66bbed`: six specialized workflows passed; general CI failed for the same reason.
- The failure is present on current `main`, not introduced by these PRs. `npm audit --omit=dev` reported zero vulnerabilities; the full dependency tree reported 9 findings (7 moderate, 1 high, 1 critical): `cross-spawn` critical, `ws` high, and nested `minimatch` moderate through `typescript-eslint` 8.72.2. See PR #157's fresh comment. Do not bypass the audit or merge broad major updates without compatibility verification.

### Disaster recovery — latest evidence

- Latest successful encrypted Production backup remains backup-runner run `45764308295`, created 2026-11-26. A read-only check of the latest 10 backup-runner workflows on 2026-12-05 found no newer successful Production backup. The owner-approved 24-hour RPO is currently breached by more than nine days.
- The owner's 2026-11-29 Termux attempt passed local age decryption, archive integrity, `pg_restore --list` and schema-only export. `full.dump` was PostgreSQL 17.6 custom format with 1,799 TOC entries; installed `pg_restore` was 18.7. Independent local restore failed because `supabase_vault` extension/control files were missing. No complete restore, restored row-count/catalog parity or RTO was proven by this attempt.
- The separate 2026-11-22 independent PostgreSQL 17 restore remains PASS for that snapshot only. Do not generalize it to the later 2026-11-26 backup. Hosted restore, control-plane recovery, Storage/Vault recovery and measured RTO remain OPEN. Production and QA were not modified.

**Release decision remains NO-GO for real clinical/financial operation** until Production security/migration provenance, fresh encrypted backup and successful isolated restore, pharmacist/prescriber acceptance, clinical approval, printer/UAT and rollback/read-back gates are satisfied.


## Live reconciliation — 2026-12-15

### Production recovery and owner access
- Production Supabase project `jewzonxplxhogqrnhosl` is `ACTIVE_HEALTHY` (PostgreSQL 17.6.1.155). It had been intentionally paused for the backup workflow; it has now been resumed. QA project `hopfohcnrtbiqjkgeukz` remains `INACTIVE` and was not resumed.
- Live Production HTTP checks: `/` redirects to `/auth`; `/auth` renders the sign-in page; `/api/health` returns `alive`; `/api/ready` returns `ready` with `supabaseAuth=ok`. The readiness endpoint checks Supabase Auth only, not PostgREST/database query readiness or clinical workflow acceptance.
- `public.setup_required()` returns `false`; the production app correctly routes to sign-in rather than first-run setup.
- Owner confirmed the intended existing super-admin account is `admin@roshan.com` and has already signed in. The earlier `roshan@admin.com` string was a typo; no password reset or Auth mutation was needed.
- Production still has six Auth identities and six active application user profiles. No patient/business data was changed during this recovery.

### Current release blockers reconfirmed
- Production migration ledger remains 129 entries, latest `20261102232941`; no Production migrations were applied.
- Production private-helper EXECUTE ACL exposure and legacy public pharmacy dispense-wrapper grants remain open under Issue #218. Phase 55B correction is merged and QA-tested but not applied to Production.
- Latest successful encrypted Production backup remains 2026-11-26 (run `45764308295`); owner-side independent restore/RTO and full DR evidence remain open under Issue #199. The 24-hour RPO is breached.
- PR #311 and #312 refreshed CI candidates have their specialized database/security workflows passing, but general CI fails on the full dependency audit. PR #316 has the same general CI failure. PR #157 is a broad major dependency update candidate and must not be merged without compatibility/security reconciliation.
- Main's docs-only audit/correction PRs #317 and #318 are merged. The detailed live recovery evidence and corrections are in `docs/PRODUCTION_RECOVERY_AUDIT_2026-12-15.md`.

**Disposition:** Production infrastructure and owner administrator access are operational. Production remains **NO-GO for real clinical/financial operation** until security/migration provenance, fresh encrypted backup/independent restore, pharmacist/prescriber acceptance, clinical approval, printing/UAT, and rollback/read-back gates pass.
