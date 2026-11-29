# Database migration manifest

Last captured catalog fingerprint: **2026-10-21**, PostgreSQL **17.6**, schema snapshot at migration **115** (`20261020232033_roshan_phase39_permissions_lab_catalog_and_audit_closure`). The seven-category SHA-256 fingerprint is recorded in `docs/live-catalog-fingerprint-v115.json`; clean-room CI replays migrations 113–115 and requires exact count + digest matches.


## Live ledger freshness notice — 2026-11-09

Read-only live ledgers rechecked 2026-11-29 contain 129 Production rows (latest `20261102232941`) and 33 QA rows (latest `20261129102050`). This manifest's catalog fingerprint remains v115 and is not a full current ledger/source map. See [`docs/LIVE_MIGRATION_LEDGER_RECONCILIATION_2026-11-09.md`](../docs/LIVE_MIGRATION_LEDGER_RECONCILIATION_2026-11-09.md). The CI source-parity job validates the tracked subset only; it does not prove live-ledger parity. Phase 57 is QA-applied as `20261104065852`. Its immutable source is restored byte-for-byte on `main` by merged PR #228 (10,954 stored/source bytes; MD5 `921970d4d86b32dccd430a0ea0ef8745`; Git blob `9db6768999352c32081f69b5e665c3cc95452616`). Phase 57B free-text/external-prescription rejection is applied in QA as `20261111215510`; it is not applied to Production. Production has no Phase 57/57B ledger row and its current function still uses `COALESCE(pi.quantity,1)`. Do not replay historical ledger rows or infer that Production is reconciled.

## Canonical clean-room baseline

- File: db/baseline/0000_roshan_pg17_baseline_v112.sql
- Purpose: replay the application schema snapshot on a disposable PostgreSQL 17 database without depending on missing historical Supabase migration-ledger entries before 20260818.
- Source: read-only catalog extraction from Supabase project jewzonxplxhogqrnhosl; no production DDL or DML was run to generate it.
- Captured application objects: 56 public tables, 213 table constraints, 163 non-constraint indexes, 126 functions/procedures in public and private, 47 public triggers, 203 public RLS policies, RLS enablement, views, sequence ownership, and effective table/sequence/schema/function ACLs.
- Platform compatibility: creates a minimal auth.users / auth.uid() shim and roles needed for plain PostgreSQL CI. It is not a replacement for Supabase-managed platform schemas/services (storage, realtime, Vault, Edge Functions, Auth configuration) and must never be applied to production.
- Data policy: schema only. No patient, visit, result, certificate, financial, inventory, or other business rows are exported.
- CI: clinical-e2e-acceptance replays this file against an empty postgres:17 database and separately runs the synthetic clinical acceptance workflow in another disposable database.

## Clinical acceptance workflow

- SQL acceptance: db/tests/clinical_e2e_acceptance_workflow.sql
- Fixture: db/tests/clinical_security_hardening_fixture.sql
- Assertions run after Phase 31 Expand and Contract SQL on a separate PostgreSQL 17 database.
- Covers receptionist registration + visit/queue creation, lab technician partial result save, item completion and idempotent resave, atomic doctor visit/queue completion, visit-linked certificate serial generation, pharmacist rejection, and cancelled-visit rejection.
- All test writes are enclosed in a transaction and rolled back. The SQL test contains synthetic UUIDs and explicitly forbids production use.
- Frontend/service contract test: tests/clinical-e2e-acceptance.test.ts, included in npm run test:guard.

## Reconciliation rules

1. Treat the baseline as the canonical application-schema starting point for new clean-room PostgreSQL 17 CI tests.
2. New database changes still require a forward migration file, a focused fixture/assertion, and updates to the CI baseline/replay checks when the canonical snapshot intentionally advances.
3. Never use the baseline as a production migration and never point the acceptance fixture at the live Supabase project.
4. Before changing the snapshot version, capture the live ledger and catalog counts again and update this manifest, the baseline header, and the CI assertions in one PR.


## Phase 33 staged Storage/Realtime migration

- Candidate: `db/roshan_phase33_storage_and_realtime.sql`; three private clinical buckets with branch UUID folder scoping, permission checks, and restrictive boundary policies that cannot be bypassed by older permissive policies.
- Private topics use `branch:<uuid>:queue` and `branch:<uuid>:lab`; browser publishing is intentionally not granted. If `supabase_realtime` exists, queue and lab source tables are added only when missing; existing source-table RLS remains the Postgres Changes row boundary.
- CI fixture/assertions: `db/tests/phase33_storage_realtime_fixture.sql` and `db/tests/phase33_storage_realtime_assertions.sql`, replayed after the canonical baseline in isolated PostgreSQL 17.
- This migration is staged in PR #80 only; do not apply it to the live Supabase project as part of this task.


## Phase 34 production closure and Phase 35 frontend wiring — 2026-10-20

- Live Supabase ledger: **113 migrations**, latest `20261020090350_roshan_phase34_storage_guard_lab_verify_realtime`.
- The consolidated SQL uses guarded Storage and Realtime policy DDL and does not attempt to change ownership-controlled `storage.objects` RLS.
- Read-only live verification confirmed the three private clinical buckets, `public.verify_lab_order(uuid)`, lab verification columns, audit mutation triggers, and publication membership for `queue_tickets`, `lab_orders`, and `visits`.
- Phase 35 wires branch-scoped Realtime invalidation into consultation, queue, lab list/detail, and certificate screens. Server lab verification and Realtime default on unless `VITE_ROSHAN_PHASE34_ENABLED=false`; direct browser Storage upload remains opt-in via `VITE_ROSHAN_STORAGE_DIRECT_UPLOAD_ENABLED=true`.
- No production business data was used. Historical snapshot remains 93 mappings; forward-source delta now tracks 17 migrations through version `20261020090350`.


## Phase 36 live-ledger update — 2026-10-20

- Verified live migration ledger: **114 entries**, latest `20261020111126_roshan_phase36_audit_coverage_and_visit_lifecycle_guards`.
- Tracked source: `db/roshan_phase36_audit_coverage_and_visit_lifecycle_guards.sql`. It adds audit coverage on insurance prior authorizations, medical certificates, and patient discounts; clinical parent-link/cancelled-visit guards on five tables; and publication membership for prescriptions and invoices.
- The forward delta retains the frozen 93-entry historical snapshot and tracks 18 forward-source mappings. CI verifies normalized repository SQL SHA-256; the Supabase migration-history interface does not expose stored SQL, so independent live SQL hash equality is not claimed.
- Frontend Realtime invalidates pharmacy/billing query keys. Direct clinical Storage remains opt-in; print remains available when the feature flag is off.


## Phase 39 — migration 115 and catalog closure

- Live ledger: 115 migrations, latest version `20261020232033`.
- The read-only production query confirmed `public.permissions` contains `visits.delete`; the captured row was reduced to the permission code/name in documentation, with no user or patient data involved.
- The seven-category in-database SHA-256 fingerprint is stored in `docs/live-catalog-fingerprint-v115.json`. Compared with v114, the trigger category advances from 57 to 64 objects, matching the seven Phase 39 audit triggers; other six category fingerprints remain unchanged.
- CI applies the canonical v112 baseline, migration 113 (Phase 34), migration 114 (Phase 36), and migration 115 (Phase 39) in order on disposable PostgreSQL 17 before computing the fingerprint. Production is read-only and is never used for replay.
- The live migration ledger does not expose persisted migration SQL bytes; the tracked normalized source hash is not claimed as a byte-for-byte live SQL hash.

## Phase 40 — final release seal

- Captured the v115 fingerprint with one read-only PostgreSQL SELECT that computes all seven SHA-256 digests in the database.
- Release seal is complete only when the exact replay comparator reports `exact_match: true`, `matched_categories: 7`, `total_categories: 7` on the Phase 40 PR head and the PR is squash-merged.


## Phase 45 candidate — atomic visit/queue completion retry

- Candidate source: `db/roshan_phase45_atomic_visit_queue_completion_retry.sql`.
- First completion assigns one server-side timestamp to the visit and linked queue tickets; retry repairs active tickets using the visit's authoritative timestamp, even if the ticket carries a stale completion time. A completed visit missing its timestamp fails closed for manual repair rather than mutating the visit row.
- The UI delegates linked visit completion to `complete_visit_atomic` and performs no second browser-side ticket update.
- PostgreSQL 17 isolated CI asserts retry repair, timestamp alignment, and preservation of the visit's original completion timestamp and `updated_at`.
- **Candidate only; not applied to production.** Production migration remains gated on exact-head CI, migration review, and explicit release approval.


## Phase 46 candidate — UAT schema compatibility (2026-10-31)

- Candidate: `db/roshan_phase46_uat_schema_compatibility.sql`.
- Adds `patients.allergies text` and `prescriptions.branch_id uuid` for the two missing columns independently observed on production and isolated QA during live browser UAT.
- Prescription branch is copied only from the linked visit; the migration aborts on malformed patient/visit links or conflicting pre-existing branch values. A private SECURITY DEFINER trigger with an empty fixed search_path derives branch_id for future visit-linked prescriptions and rejects wrong patient, wrong branch, missing/deleted visit, or new unlinked prescription. Legacy unlinked prescriptions remain NULL and can receive non-identity updates.
- FK and branch/status/created_at index are included. No NOT NULL constraint is imposed because historical unlinked rows are retained without guessed attribution.
- Disposable PG17 fixture/assertions: `db/tests/phase46_uat_schema_compatibility_fixture.sql` and `db/tests/phase46_uat_schema_compatibility_assertions.sql`; focused workflow: `.github/workflows/ci-phase46-uat-schema-compatibility.yml`.
- **Candidate only:** not applied to QA or production. Do not update the canonical v115 baseline/fingerprint until a separately approved live migration and catalog capture establish the next canonical snapshot.
- Full UAT evidence: `docs/UAT_PHASE46_SCHEMA_COMPATIBILITY_2026-10-31.md`.


## Phase 47 candidate — visit and queue branch attribution (2026-10-31)

- Candidate: `db/roshan_phase47_queue_branch_attribution.sql`.
- Adds `queue_tickets.branch_id uuid`, FK and branch/date/status index because the live Queue route selects the field but the production table lacked it.
- In a deployment with exactly one active branch, backfills branchless visits only from the patient's explicitly assigned branch; with multiple active branches, inactive branches, or unassigned patients, it does not guess.
- Backfills queue tickets from the authoritative visit and adds invoker triggers that keep new visit and queue-ticket branch attribution consistent.
- Disposable PostgreSQL 17 fixture/assertions: `db/tests/phase47_queue_branch_fixture.sql` and `db/tests/phase47_queue_branch_assertions.sql`; exact-head workflow is part of `.github/workflows/ci-phase46-uat-schema-compatibility.yml` and also has a dedicated workflow file.
- Applied and read back in isolated QA as migration `roshan_phase47_queue_branch_attribution` (version `20261031070544`). Production remains unchanged until the reviewed PR is merged and the required backup/release gate is satisfied.


## Phase 46/47 production application record — 2026-10-31

- Phase 46 `roshan_phase46_uat_schema_compatibility` applied to production as version `20261031071119` and QA as `20261031065937`.
- Phase 47 `roshan_phase47_queue_branch_attribution` applied to production as version `20261031071122` and QA as `20261031070544`.
- Phase 46/47 are now applied forward migrations, not candidates. Historical Phase 39 migration `20261020232033` remains unchanged and is already applied.
- Production post-apply catalog and branch-integrity checks passed. See `docs/PRODUCTION_ROLLOUT_2026-10-31.md`.




## Phase 48 candidate — Storage entity/branch binding (2026-10-31)

- Candidate: `db/roshan_phase48_storage_entity_branch_binding.sql`; Phase 47 is already reserved for visit/queue branch attribution and is applied to QA and production. Phase 48 remains a source candidate only.
- Supported private upload contracts resolve lab-report UUIDs to `lab_orders.id` and certificate integer IDs to `medical_certificates.id`. Both require active entity/parent rows and exact path-branch equality; linked visits must belong to the same patient and have the same explicit branch. Branchless visits fail closed.
- `roshan-clinical-attachments` remains fail-closed because no active uploader or approved entity-key contract exists. A generic `attachments` row is not an implicit Storage contract; typed client upload support is removed and the database boundary denies the bucket even when a matching synthetic row exists.
- The helper is `STABLE SECURITY DEFINER`, uses an empty fixed `search_path`, and is not directly executable by browser/service roles. The existing Phase 34 permission matrix remains unchanged for the two supported buckets.
- **Test-first:** the new source guard failed against the previous Phase 47 candidate before the correction (3/4 focused assertions passed). An initial exact-head lint run caught one Prettier wrapping issue; it was fixed in commit `355d24c04afc333ea8d2848131efbcb87eb38fff`.
- **Exact-head PostgreSQL 17: PASS** — PR #148 current head `1cd9f71bbb769615ba702e836d4620810480e504` (code-bearing commit `355d24c04afc333ea8d2848131efbcb87eb38fff`), workflow run [41180748822](https://github.com/crauch2088-source/roshan-health-hub/actions/runs/41180748822), job `124477494190`. It replayed the canonical v112 baseline, Phase 34 Storage migration, Phase 33 assertions, Phase 48 candidate, and Phase 48 assertions; focused source suite reported 15/15 pass, 0 fail.
- **Aggregate CI: PASS** — run [41180748870](https://github.com/crauch2088-source/roshan-health-hub/actions/runs/41180748870), job `124477494519`. Node 22 lockfile install, production dependency audit, complete-tree high/critical audit, role-guard tests, typecheck, lint, and production build all passed. Production dependency audit found 0 vulnerabilities. The complete development-inclusive tree still reports 14 moderate `minimatch <11.0.1` advisories; the current gate allows moderate dev-only findings but blocks high/critical. These advisories are **not fixed** and remain a separate dependency follow-up.
- Exact-head PR check inventory: **27 success, 1 intentionally skipped, 0 failures**. The skipped canonical PG17/authenticated clinical acceptance job remains deferred by design. Local Node 24 source regressions also passed 4/4 (`phase33-storage-realtime`) and 11/11 (`phase34-consolidated`); the temporary shell's full guard attempt was 220/221 because it lacked installed `zod`, so GitHub CI is the authoritative complete runtime check.
- No QA/production migration, Storage configuration, object, patient, clinical, or financial record was changed. PR #148 remains draft/open pending independent review and separate live-apply authorization; Issue #95 remains open and authenticated clinical E2E remains deferred.
- **Next:** obtain independent review of the Phase 48 candidate and assess the separate release gate; then address the 14 moderate development-tree `minimatch` advisories without forced major downgrades, followed by Issue #146's setup RPC exposure. Do not apply Phase 48 to QA or production without separate explicit authorization.


## Phase 48 application record — 2026-10-31 (read-back 2026-11-01)

- Forward migration source: `db/roshan_phase48_storage_entity_branch_binding.sql`.
- Supabase migration ledger confirms production version `20261031103927` and isolated QA version `20261031103912`; current ledger counts are 118 production entries and 12 QA entries.
- Read-only catalog checks in both projects confirm the helper `private.phase48_storage_entity_branch_matches(text,text)` is STABLE SECURITY DEFINER with an empty search path and no direct EXECUTE grant to anon, authenticated, or service_role.
- The four Phase 34 restrictive Storage boundary policies remain RESTRICTIVE for SELECT, INSERT, UPDATE, and DELETE in both projects. The helper is called from the existing SECURITY DEFINER boundary; it is not exposed as a browser RPC.
- This supersedes the earlier Phase 48 candidate-only note. No additional migration was applied during the 2026-11-01 verification.


## QA view security-invoker reconciliation — 2026-11-01 read-back

- Isolated QA migration `20261031071243 qa_restore_security_invoker_on_exposed_views` is already present in the ledger; it is a QA-only reconciliation and is not part of the production migration chain.
- Read-only QA and production catalog checks confirm `security_invoker=true` on `public.cashbox_balance`, `public.follow_ups`, `public.v_patient_receivables`, and `public.v_supplier_outstanding`. Authenticated SELECT remains true and anon SELECT false for all four views.
- PR #141 still needs a current-main refresh so the canonical v112 baseline preserves these options and the disposable PostgreSQL 17 replay proves idempotence. Do not rerun the already-applied QA script.


## QA view security-invoker baseline closure — 2026-11-02

- PR [#141](https://github.com/crauch2088-source/roshan-health-hub/pull/141) was squash-merged as `9f17d2bb6d3290b036de71da9cb147540707d17a`.
- The canonical v112 baseline now defines `security_invoker=true` on `cashbox_balance`, `follow_ups`, `v_patient_receivables`, and `v_supplier_outstanding`, with a fail-closed catalog assertion inside the baseline transaction before its final COMMIT.
- The Phase 37 PostgreSQL 17 CI replay resets these options in its disposable database, applies `db/qa/20261030_restore_security_invoker_on_qa_views.sql` twice, and verifies the contract. PR-head checks were 26 success / 1 intentional clinical-acceptance skip / 0 failures; post-merge main CI [41398491594](https://github.com/crauch2088-source/roshan-health-hub/actions/runs/41398491594) was 22 success / 1 intentional skip / 0 failures.
- The QA-only reconciliation was already applied as migration `20261031071243` before this merge. It was not rerun, and no production migration or business-data write was made.
- Read-only QA/production catalog evidence confirms all four view options and the prior Security Advisor recheck found no view-specific findings. Issue [#140](https://github.com/crauch2088-source/roshan-health-hub/issues/140) is closed. The unrelated pg_trgm, SECURITY DEFINER function, and leaked-password-protection findings remain separate.
- This is baseline/QA fidelity closure, not authenticated clinical acceptance. Issue #95 remains open and clinical E2E stays deferred.


## Phase 51 candidate — anonymous setup status RPC (2026-11-02)

- Candidate: db/roshan_phase51_public_setup_required_anon.sql; source-only, not applied to QA or production.
- Replaces only the public zero-argument boolean wrapper with STABLE SECURITY DEFINER and an empty fixed search_path, calling the unchanged private.setup_required() helper by its qualified name.
- Direct EXECUTE is reset and granted only to anon and authenticated. The private helper's body, owner, ACL, and private-schema grants remain unchanged; anon cannot execute it or use the private schema.
- Disposable PostgreSQL 17 assertions check exact direct grants, function flags/return type, anon true when public.users is empty, anon false after one synthetic user row, and private-helper denial. The synthetic row is in a transaction that is rolled back.
- CI applies the candidate after the v115 catalog fingerprint comparison, leaving the canonical v115 fingerprint contract unchanged. Source regression is included in npm run test:guard.
- Phase 49 and Phase 50 are already used by the draft PR #149 pharmacy/billing candidate. Do not reuse stale migration version 117; recheck the live ledger and PR #149 merge order before assigning an actual Supabase migration timestamp.


### Phase 51 validation addendum — 2026-11-02

- PR #150 corrected code head: ef66e4bdc1d2e93e293c4bcc776a331e4e950906; exact-head inventory 29 checks, 28 success, one intentional clinical-acceptance skip, zero failures.
- CI 41399729647 passed. The Phase 51 PostgreSQL 17 step passed after the v115 7/7 catalog fingerprint check; source guard, typecheck, lint, and build passed.
- Read-only live recheck: production ledger 118 entries/latest 20261031103927; QA ledger 12/latest 20261031103912. Both still have the pre-migration public wrapper (STABLE SECURITY INVOKER, empty search_path, anon EXECUTE false); authenticated EXECUTE true. Authenticator inherits anon/authenticated/service_role membership in both environments.
- PR #150 remains Draft pending independent review. No migration timestamp has been assigned and no QA/production migration or privilege change was made.



## Phase 51 QA application — 2026-11-02

- Applied migration name `roshan_phase51_public_setup_required_anon` to isolated QA project `hopfohcnrtbiqjkgeukz`; Supabase ledger version **20261102122437**.
- Read-back confirms public.setup_required() is STABLE SECURITY DEFINER, fixed empty search_path, owned by postgres, executable by anon/authenticated only as direct grants. Anon cannot execute private.setup_required() or use schema private.
- Read-only `SET ROLE anon` execution returned the expected boolean false in initialized QA. No user, clinical, or financial rows were inserted or changed.
- Production remains at 118 entries/latest `20261031103927`; Phase 51 is **not applied** to production pending manual logical backup, off-site storage, and restore rehearsal required by the production rollout gate.
- Source PR #150 merged as `0bb8bab7acee6acccb1fadeb0ae7a5270f097c4a`; exact-head CI [41400152008](https://github.com/crauch2088-source/roshan-health-hub/actions/runs/41400152008) passed 28 checks with one intentional clinical-acceptance skip and zero failures.


## Phase 49 candidate — atomic pharmacy dispense and stock ledger RLS (2026-10-31)

- Adds private.pharmacy_dispense_idempotency and public.atomic_pharmacy_dispense(uuid,boolean,uuid); identical request IDs replay the prior batch result; key/actor/payload mismatch is rejected.
- FEFO now requires exact patient-branch batch ownership and known, non-expired expiry. Super-admin status does not make branch stock fungible.
- Revokes dispense-only fn_dispense_prescription(uuid). The invoice-coupled legacy function remains temporarily callable until frontend cutover.
- Browser writes to stock_movements are revoked; authenticated SELECT remains permission-checked and branch-scoped.
- Candidate only: not applied to QA or production.

## Phase 50 candidate — clinical visit completion and consultation billing (2026-10-31)

- Adds complete_clinical_visit_and_bill(uuid): checks permission, active patient/visit, exact branch match, cancelled status and finite two-decimal consultation fee; bills before completing; aligns queue tickets to one timestamp.
- Existing complete_visit_atomic(uuid) remains as a compatibility wrapper.
- Disposable PG17 critical-path workflow verifies same-invoice pharmacy + consultation lines, no double charge on retry, expired batch rollback, idempotent dispense replay, and stock-ledger privilege boundary.
- Candidate only: not applied to QA or production.


### Phase 49 additional inventory guards

- Browser access to pharmacy_inventory is SELECT-only; receipt and dispense remain the supported write workflows.
- Positive-quantity batches require a known expiry; legacy NULL-expiry rows remain stored but non-dispensable.
- Direct authenticated changes to medicines.stock_quantity are rejected; the aggregate is maintained by atomic receive/dispense RPCs.
- Stock movement branch attribution for super-admin no-visit dispensing is anchored to the patient's branch.


### Phase 49 stock-entry source-of-truth correction

- New medicine master records are created with stock_quantity = 0; initial quantities must enter through the atomic batch receipt RPC.
- Batch receipt requires expiry at both UI and database layers. Existing legacy NULL-expiry rows are retained but cannot be dispensed.
- Direct authenticated changes to medicines.stock_quantity are rejected; pharmacy_inventory and stock_movements are browser SELECT-only.


The combined PG17 critical-path replay follows the canonical Phase 48 fixture order: v112 baseline, Storage/Realtime fixture, Phase 34, Phase 48, then Phases 49 and 50. Phase 46 and 47 remain covered by their own isolated fixture workflows and are intentionally not replayed into this baseline test.


- Browser acceptance: `docs/PHASE49_50_E2E_ACCEPTANCE_RUNBOOK_2026-10-31.md` — manual QA scenarios prepared; not executed. The PG17 integration suite is not a substitute for staff/browser E2E.


## Phase 52 candidate — reporting and analytics (2026-11-02)

- Candidate migration: `db/roshan_phase52_reporting_analytics.sql`; source-only and **not applied** to QA or production.
- Adds `public.get_reporting_analytics(date,date,uuid)`, a STABLE SECURITY INVOKER read-only RPC. It requires `reports.read`, a valid authenticated app user, an inclusive date range no longer than 366 days, and branch access when a branch is explicitly requested.
- The RPC relies on underlying table grants/RLS, returns aggregates only (summary KPIs, monthly cash/visit trends, department/doctor/test/diagnosis counts), and never returns patient identifiers, notes, or raw clinical rows. It uses Africa/Khartoum clinic-local date boundaries.
- EXECUTE is revoked from PUBLIC, anon and service_role; authenticated receives the only application grant. No SECURITY DEFINER is introduced. The payload includes per-domain permission coverage flags so restricted domains (notably insurance for legacy-admin roles) cannot be mistaken for true zero totals.
- Disposable PostgreSQL 17 workflow replays the canonical v112 baseline and Phase 34/46/47/48/49/50/51 prerequisites before Phase 52 catalog/ACL assertions. Source guard tests date bounds, route RPC usage, aggregate-only export, and workflow isolation.
- UI candidate updates `src/routes/_authenticated/reports.tsx` to use the bounded aggregate RPC, monthly trend export and summary CSV; `src/lib/reporting.ts` validates dates. Arabic/English labels are added in `src/lib/i18n.tsx`.
- No receipt/prescription print templates, inter-branch stock transfer writes, or insurance claim workflow changes are included. Those are separate phases below in the roadmap document; they need their own domain-specific safety and accounting contracts.

## Phase 49–52 production/QA provenance update — 2026-11-03

- Read-only ledger/catalog verification now confirms 129 production migration rows (latest `20261102232941`) and 17 QA rows (latest `20261102232905`). This supersedes the earlier candidate-only status notes for Phases 49–52.
- Production rows `20261102232823`, `20261102232849`, `20261102232852`, and `20261102232855` match the current Phase 49–52 source files after removing only the terminal `COMMIT;` wrapper and trailing whitespace. Exact SHA-256 mappings and source Git blob SHAs are in `docs/recovered-migrations/phase49-52-provenance.json`.
- Production row `20261102232819` is an unmapped table/index rename; its exact SQL is quarantined under `docs/recovered-migrations/sql/` and is not a canonical deployment migration.
- Production row `20261102232941` is an unmapped cleanup/reversal `DO` block. The public copy is redacted because the stored SQL contains fixed production UUIDs. Its original ledger SHA-256 is preserved in the scoped provenance report; the redacted artifact is non-replayable.
- Four earlier 134-byte production ledger rows are placeholder statements, not the Phase 49–52 migration bodies. The private archive does not contain full migration SQL.
- This is a scoped provenance reconciliation, not full migration-chain replay, full schema parity, or data-level validation. Backup/restore remains unverified; no further production database change is authorized by this documentation update.

## Live migration addendum — 2026-11-03

The historical entries above remain unchanged. Current environment ledgers and forward phases:

| Phase | Source file | QA applied version | Production state |
|---|---|---|---|
| 54 | `db/roshan_phase54_source_aware_financial_reversal.sql` | `20261103114242` | Not applied |
| 54B | `db/roshan_phase54b_payment_updated_at_compat.sql` | `20261103114612` | Not applied |
| 54C | `db/roshan_phase54c_branchless_receipt_integrity.sql` | `20261103115649` | Not applied |
| 55 | `db/roshan_phase55_clinical_parent_guard_acl_reconciliation.sql` | `20261103155227` | Not applied |
| 57 | `db/roshan_phase57_pharmacy_quantity_required_guard.sql` (immutable QA-applied body) | `20261104065852` | Not applied |
| 57B | `db/roshan_phase57b_free_text_external_prescription_guard.sql` (forward-only candidate) | Candidate only | Not applied |

As checked on 2026-11-03 after Phase55 QA application, Production records 129 migrations and QA records 21. These counts do not establish schema parity; see `docs/SCHEMA_PARITY_AUDIT_2026-11-03.md` for read-only catalog fingerprints and known function/ACL differences. Phase54/54B/54C/55 are applied only in QA. Production remains unchanged.

**Production safety:** no production Phase54/54B/54C/55 DDL is authorized until an encrypted backup and isolated restore are verified. Do not replay the redacted production migration `20261102232941`.

## Current live pharmacy migration reconciliation — 2026-11-12

This read-back supersedes the earlier 2026-11-09/2026-11-03 QA ledger counts and Phase 57B candidate-only status above. Direct read-only queries of `supabase_migrations.schema_migrations` on 2026-11-12 show:

| Environment | Version | Migration name | Stored statement bytes | Stored statement MD5 |
|---|---|---|---:|---|
| QA | `20261104065852` | `roshan_phase57_pharmacy_quantity_required_guard` | 10,954 | `921970d4d86b32dccd430a0ea0ef8745` |
| QA | `20261111215510` | `roshan_phase57b_free_text_external_prescription_guard` | 11,525 | `bfd2df24224752a1488f2f05494f4211` |
| QA | `20261111223309` | `roshan_phase61_prescription_item_correction_workflow` | 38,534 | `6d4d05a084d14d7d354385b32e8e745e` |
| Production | — | None of the three versions above is recorded | — | — |

The QA ledger now has 24 rows and its latest migration is Phase 61 (`20261111223309`). Production has 129 rows and latest version `20261102232941`. The live effective dispensing-function read-back confirms that QA has the Phase 57 quantity rejection plus Phase 57B free-text/external-prescription rejection; Production still contains the legacy `COALESCE(pi.quantity,1)` fallback and lacks both guards.

Tracked source files:
- Phase 57: `db/roshan_phase57_pharmacy_quantity_required_guard.sql`, Git blob `9db6768999352c32081f69b5e665c3cc95452616`.
- Phase 57B: `db/roshan_phase57b_free_text_external_prescription_guard.sql`, Git blob `57516e08de8e314f687c21f2f292199d3adff178`.

The Git blob SHA is not the stored-statement MD5. Preserve the migration SQL payload exactly; do not normalize, regenerate, or hand-edit either migration during Production promotion. Phase 57B is QA-applied, not candidate-only. Phase 61 is also QA-applied but is deliberately excluded from the Production pharmacy hotfix package because its UI/workflow acceptance is a separate release gate.

No Production or QA writes were performed during this read-back.


## Live migration ledger and source delta — 2026-11-13

This read-back supersedes the 2026-11-12 row count and the earlier Phase 57B candidate-only wording above. It is metadata/catalog evidence only; no hosted DDL/DML, migration repair or ledger write occurred.

| Environment | PostgreSQL | Ledger rows | Latest version | Latest migration |
|---|---|---:|---|---|
| Production | 17.6 | 129 | 20261102232941 | roshan_synthetic_patient_cleanup_and_stock_ledger_reversal |
| QA | 17.11 | 26 | 20261112061251 | roshan_phase59_receipt_currency_provenance |

The ledgers share only three version IDs; all three have different names and statement fingerprints. Production has 126 version IDs not present in QA; QA has 23 not present in Production. Do not repair this with manual INSERTs, copied ledger rows, blind replay, or timestamp reassignment.

Current QA-only forward phases:
- Phase 55: 20261103155227 — private helper ACL reconciliation.
- Phase 57: 20261104065852 — required quantity guard.
- Phase 57B: 20261111215510 — free-text and external prescription rejection.
- Phase 61: 20261111223309 — pharmacist-to-prescriber correction workflow.
- Phase 58: 20261112061219 — persisted SDG currency provenance.
- Phase 59: 20261112061251 — persisted receipt currency provenance.

None of these versions is recorded in Production. Production still has the four superseded 134-byte Phase 49–52 placeholders; its later reconciled Phase 49–52 rows remain separate historical records. QA's four-row forward delta since the 2026-11-10 source-map snapshot is documented in docs/LIVE_MIGRATION_QA_DELTA_2026-11-13.json.

Source evidence:
- Phase 57B source is on main at Git blob 57516e08de8e314f687c21f2f292199d3adff178; the 11,525-byte QA stored payload matches the extracted function-DDL payload (MD5 bfd2df24224752a1488f2f05494f4211), excluding migration comments and transaction wrapper.
- Phase 58 source is on main at blob e4f47d0df22ec095207f8ea27ad7395aa26779f2; QA stores 8,347 bytes, MD5 df5eb42bac7f8a1addc443d6d825a9a1.
- Phase 59 source is on main at blob 49dbd1a686e17cbdc8341cb27675301f9cfbc5b3; QA stores 4,365 bytes, MD5 3e356de0f959e9674e87198eb18b04a6.
- Historical QA-applied Phase 61 source: blob `1abbb3b0238ffee44d851ff90d065165f925a605`, version `20261111223309`, 38,534 stored bytes, MD5 `6d4d05a084d14d7d354385b32e8e745e`. Current mainline source: blob `a9bfec947bfb7f3355fbd60807d9e34131071261`, 39,625 bytes. The mainline delta adds `private.app_has_role_permission` and replaces broad `app_has_perm()`/Super Admin bypasses with explicit pharmacist/doctor role allowlists for correction request, resolution and prescription creation. This is intentional forward hardening; it is not byte-identical to the older QA-applied payload. The combined PG17 workflow must validate the current mainline source before QA/Production rollout.
- Production has no Phase 55/57/57B/58/59/61/61B/61C ledger row. Its active invoice-linked dispense function still contains the NULL-to-one quantity fallback and lacks Phase 57B free-text/external-prescription rejection. Production also lacks the Phase 61/61B helper and correction workflow tables. Phase 61C must not be applied alone.

The 2026-11-10 consolidated source map remains a historical 129/22 snapshot. Do not edit it retroactively; use the dated 2026-11-13 QA delta and this addendum for current row counts. The 94-row APPLIED_MIGRATION_INVENTORY remains historical and is not the live ledger.



## Phase 61B — explicit clinical role boundary (2026-11-14)

| Environment | Version | Migration name | Status |
|---|---|---|---|
| QA | `20261113232719` | `roshan_phase61b_clinical_role_boundary` | Applied; 8,844 stored bytes, MD5 `9f5095e70fa9cc6ed7e7fe83f7766312` |
| Production | — | `roshan_phase61b_clinical_role_boundary` | Not applied; owner authorized rollout work 2026-11-25, subject to release gates |

Phase 61B is a forward-only correction for the QA-applied Phase 61 workflow. It moves the original SECURITY DEFINER RPC implementations into the private schema, revokes direct execution of those unchecked functions, and exposes same-signature public wrappers that require explicit pharmacist or clinical-prescriber role permission. It prevents the global `app_has_perm()` Super Admin bypass from becoming clinical prescribing, pharmacist correction or pharmacy dispensing authority. QA source hash is confirmed exact. Production lacks Phase 61 and 61B. The owner authorized implementation/merge/QA/Production work on 2026-11-25; no Production DDL has yet been executed. Production rollout remains gated by the combined upgrade-path tests, fresh backup/restore evidence and authenticated role acceptance.

The older Phase 61 source note above is retained as historical provenance. Phase 61B is already applied in QA; it is not applied in Production. The current mainline Phase 61 source is a stricter forward revision and requires the combined PG17 upgrade path before any hosted application.


## Phase 61C — canonical pharmacist-only dispensing boundary (2026-11-25)

| Environment | Version | Migration name | Status |
|---|---|---|---|
| QA | `20261125220954` | `roshan_phase61c_atomic_dispense_role_boundary` | Applied and read back |
| Production | — | `roshan_phase61c_atomic_dispense_role_boundary` | Not applied |

Phase 61C wraps both `public.atomic_pharmacy_dispense(uuid,boolean,uuid)` and the direct `public.fn_dispense_prescription_with_invoice(uuid,boolean)` alias. Both require the canonical `pharmacist` role plus `pharmacy.update` and `billing.create`; Admin, Super Admin, Doctor and `legacy_pharmacist` are denied before idempotency or payload work. The unchecked implementations move to `private` and lose API-role EXECUTE grants. The UI now exposes dispense only to canonical `pharmacist`; legacy compatibility remains separate for correction requests.

**Required application order for Production:** Phase 57 → Phase 57B → current hardened Phase 61 → Phase 61B → Phase 61C. Phase 57/57B are necessary because the current Production invoice-linked function still has the NULL-to-one quantity fallback and permits free-text/external prescription lines; Phase 61B moves that function into `private`, and Phase 61C wraps both entry points. The PR #250 PG17 workflow replays this complete chain and runs two-session same-prescription/different-request-key and final-stock races.

Owner authorization for implementation, merge and environment work was given on 2026-11-25. This is not evidence that any hosted migration has run. QA Phase 61C was applied as `20261125220954` after the exact-head PostgreSQL 17 upgrade-path workflow. Production remains gated by a fresh backup/restore point, exact migration provenance, independent security review, authenticated role tests and operational acceptance.

## 2026-11-25 historical live ledger recheck (superseded by 2026-11-29)

- Production: 129 migration rows; latest `20261102232941`.
- QA: 30 migration rows; latest `20261122152027`.
- QA Phase 57: `20261104065852`; Phase 57B: `20261111215510`; Phase 61: `20261111223309`; Phase 61B: `20261113232719`.
- Production has none of those Phase 57/57B/61/61B rows. Phase 61C is applied in QA as `20261125220954`; Production does not have Phase 61C or its prerequisite chain.
- The Phase 57 source matches the QA stored payload exactly (10,954 bytes, MD5 `921970d4d86b32dccd430a0ea0ef8745`). Phase 57B's stored function-DDL payload matches the tracked migration after excluding the header comments and transaction wrapper (11,525 bytes, MD5 `bfd2df24224752a1488f2f05494f4211`). Phase 61B source matches its QA-applied payload (8,844 bytes, MD5 `9f5095e70fa9cc6ed7e7fe83f7766312`).
- No Production DDL/DML or migration-ledger change was performed in this review.


## Phase 55B — private-helper ACL and insurance RLS reconciliation (2026-11-25)

- Source: `db/roshan_phase55b_private_helper_acl_reconciliation.sql`; corrected implementation merged in PR #305 (supersedes PR #300).
- QA applied version: `20261125225912 / roshan_phase55b_private_helper_acl_reconciliation`.
- The forward migration revokes application-role EXECUTE on `private.app_has_claim_branch(uuid)` and `private.sync_user_role_text()`, then installs an authenticated-only SECURITY DEFINER branch wrapper with an empty fixed search_path.
- It rebinds the actual live policies `insurance_claim_items_sel`, `insurance_claim_items_ins`, `insurance_claim_payments_sel`, and `insurance_claim_payments_ins`; the `insurance.read` and `insurance.create` predicates are preserved. The wrapper also checks at least one of those permissions before returning branch membership.
- PR #305 merged after 9/9 exact-head workflows passed, including PostgreSQL 17 insurance SELECT/INSERT, branch-denial, direct-helper ACL, trigger-continuity and idempotence assertions.
- Production: **not applied**. Production still has NULL ACLs for the two private helpers and its original insurance policies. Apply only after independent SQL/security review and the wider Production migration/backup gates.
- No migration-ledger rows were manually inserted or edited.


## QA-applied pharmacy source parity — 2026-11-25

The file `db/qa-applied-migration-source-parity.json` records normalized SHA-256 hashes read from the QA `supabase_migrations.schema_migrations.statements` ledger for Phases 57, 57B, 61, 61B and 61C. The accompanying test checks repository source against those exact QA-applied hashes. PR #305 merged the literal-aware SQL normalizer and exact source-parity regression. This is a QA source-provenance check, not proof that Production has those migrations.

Phase 61 source was restored to the SQL actually applied in QA. The extra `private.app_has_role_permission` definition and role-based correction policy edits had been introduced into the Phase 61 source after QA application; that helper and role boundary belong to the subsequent Phase 61B migration. Phase 61B remains the single owner of that role-boundary implementation.


## Phase 61D correction workflow FK indexes — applied to QA 2026-11-29

The 2026-11-29 QA Performance Advisor and read-only catalog query confirmed seven unindexed foreign keys introduced by the Phase 61 correction workflow: request columns `replacement_prescription_id`, `corrected_item_id`, `patient_id`, `requested_by`, `resolved_by` and `visit_id`, plus correction-event `actor_id`. Existing indexes already cover `request_id`, `prescription_id`, `prescription_item_id` and `branch_id`; those were not duplicated.

- Source: `db/roshan_phase61d_correction_workflow_fk_indexes.sql`; merged in PR #307 (`73d7dc417d6713dab1f7482d1279bbfb8e60ed0e`).
- QA applied version: `20261129102050 / phase61d_correction_workflow_fk_indexes`.
- Disposable PostgreSQL 17 assertion: `db/tests/phase61d_correction_workflow_fk_indexes_assertions.sql`; exact-head Phase 61 workflow and all CI passed 5/5.
- The focused workflow replays Phase 49/50 prerequisites, Phase 57/57B guards, Phase 61/61B/61C and Phase 61D; it re-applies 61C and 61D for idempotence and verifies the seven indexes are valid, ready, non-unique, non-partial single-column btree indexes.
- Post-apply QA catalog verification shows every correction-workflow FK is covered by a valid index; QA Performance Advisor now reports zero unindexed-FK findings. Both correction tables had zero live rows; no business data changed.
- Production does not contain the Phase 61 correction tables or Phase 61D and was not modified. Production's two separate unindexed FKs on `private.pharmacy_dispense_idempotency_legacy_20261103` remain outside this scope pending table-use/dependency review. Do not remove or blanket-modify that legacy table.


## 2026-11-29 live ledger and release reconciliation

- Production: 129 migration records; latest `20261102232941`. No Phase 55/55B/57/57B/61/61B/61C/61D migration rows; the Phase 61 correction tables do not exist. No Production DDL/DML was performed in this campaign.
- QA: 33 migration records; latest `20261129102050`. QA contains Phase 55/55B/57/57B/61/61B/61C/61D; Phase 61D is the latest applied migration.
- PR #305 merged Phase 55B ACL/source-parity code and tests (9/9 exact-head workflows); QA's Phase 55B record predates the merge and was not re-applied.
- PR #306 deployed liveness and Auth-only readiness endpoints to Production; the readiness response does not claim PostgREST/database health.
- PR #307 merged Phase 61D indexes and stronger correction/no-side-effect tests (5/5 exact-head workflows); Phase 61D then applied to QA and verified.
- The v115 catalog fingerprint remains a historical snapshot, not a current complete source/ledger map. Never infer Production parity from QA migration history or source hashes.
