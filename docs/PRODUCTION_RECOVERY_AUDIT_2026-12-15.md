# Roshan Health Hub — Production Recovery and Read-only Audit

**Observed:** 2026-12-15  
**Repository main at audit:** `5dc54bb3b1f27ce182e7f042f4135072e635cf20`  
**Production Supabase:** PostgreSQL 17.6, project status `ACTIVE_HEALTHY`  
**Production application deployment record:** Vercel `READY`, deployed commit `db319c84da6cb3df9a878cce8814f08bd987cda6`

## What was verified

- The Production Supabase project is running and accepting database-tool connections. It had been intentionally paused for the backup workflow; this audit did not treat that planned pause as an unexplained outage.
- The Production migration ledger contains 129 entries; latest version remains `20261102232941`. No migrations were applied.
- `public.setup_required()` returns `false`; it is STABLE, SECURITY DEFINER, has an empty fixed `search_path`, and is executable by `anon` and `authenticated`. The first-run setup flow is therefore not the appropriate account-recovery path.
- Production contains six Auth users and six application user profiles (all six profiles active). The owner subsequently clarified that the correct administrator identity is the existing `admin@roshan.com` account and confirmed successful sign-in. The earlier `roshan@admin.com` lookup was based on a mistyped alias; no password reset, account creation, or Auth mutation was necessary.
- The previously documented Production private-helper EXECUTE ACL and pharmacy dispense-wrapper grants remain present on read-only inspection. Track remediation through Issues #218 and #199; do not bypass migration provenance or review.
- QA Supabase is currently `INACTIVE`; it was left untouched.
- Vercel reports the Production deployment record as `READY` and still points to the previously approved application commit. This deployment-state response is not a fresh browser/E2E acceptance or a database-readiness check.

## Actions deliberately not performed

- No Production DDL, DML, migration, ACL/RLS change, Auth mutation, password reset, synthetic record, or deployment promotion.
- No backup was triggered or repeated. The last recorded successful encrypted backup/restore evidence and its remaining owner-side verification gates remain as documented in Issue #199 and the existing DR report.
- No QA project resume, paid resource, or quota-bypassing deployment was initiated.

## Repository / CI findings

- PR #316 is a small GitHub Actions pin update, but its exact-head general CI run failed at the full development dependency audit. The run reported nine development-tree vulnerabilities: one critical `cross-spawn`, one high `ws`, and seven moderate findings including `minimatch`. The production-only audit (`npm audit --omit=dev`) reported zero vulnerabilities in that run. The integration jobs in the same run passed; the canonical authenticated clinical acceptance job was skipped. Do not merge #316 until the full audit is resolved and exact-head CI is green.
- PR #157 is a major npm dependency update candidate based on an obsolete mainline SHA; it requires reconciliation/rebase and full compatibility/security validation. Do not merge it as-is.
- No code changes or CI workflow changes were made during this audit.

## Next gates

1. Administrator access is confirmed by the owner; no account-recovery action remains open.
2. Complete independent review and the ordered migration/source reconciliation for the Production security findings tracked in #218.
3. Complete a fresh encrypted backup plus owner-side decrypt/restore and measured RTO evidence before any Production schema or privilege change (Issue #199).
4. Complete pharmacist/prescriber, clinical, staff, mobile RTL/LTR, and physical printing acceptance before declaring the clinic operationally ready.

## Owner correction and post-audit verification — 2026-12-15

- Owner confirmed the intended administrator account is `admin@roshan.com` and has already signed in successfully. The previous `roshan@admin.com` value was an owner-side typo. Account recovery is closed; no Auth changes were needed.
- Live read-only HTTP smoke checks confirmed `/` redirects to `/auth`, `/auth` renders the sign-in page, `/api/health` returns `alive`, and `/api/ready` returns `ready` with `supabaseAuth=ok`. The readiness endpoint is Auth-only and does not assert database-query or clinical workflow readiness.
- The Production Supabase project remains `ACTIVE_HEALTHY`. QA remains `INACTIVE` and was not resumed.

**Disposition:** Production infrastructure and owner administrator access are operational. Production security, disaster-recovery, clinical, and staff acceptance gates remain open. No patient or business data was changed by this audit.
