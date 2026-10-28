# Phase 3 — Design integration

Light, compact financial interface based on the approved seven-screen reference. Replaces the decorative dashboard and status badges with a straightforward header, summary, entry form, and transaction ledger. Adds edit/delete with FIFO recalculation, one-step undo, expandable FIFO lot details, and an optional help panel. CSV import retains existing parser and rejects invalid calculated rows.

## Checks
Run `npm test`, `npm run lint`, and `npm run build`. Manually verify browser persistence, mobile form, import/export, edit, delete and undo.

## Notes
This patch assumes Phase 1 and Phase 2 have already been applied. No new dependency is required. The provided HTML is a design reference, not a functioning app. Existing localStorage key is preserved.
