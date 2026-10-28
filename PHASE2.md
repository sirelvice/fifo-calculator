# Phase 2 — Premium UI

Apply this patch on `feat/fifo-reliability-premium-ui` after Phase 1.

## Included
- Clean dark layout, no particles or chart on the main screen
- Transaction entry form for stock and crypto tickers
- CSV import, template and export
- Saved transactions (browser localStorage)
- Per-currency summaries and remaining positions
- Responsive transaction ledger with row errors and deletion

## Limitations
- Fees, transfers, currency conversion and tax rules are not supported.
- Dates and prices remain subject to Phase 1 engine rules.
- Import replaces current transactions; export first to back up.
- Deleting an older purchase may invalidate subsequent sales; invalid rows remain visible.
- This patch intentionally does not change `fifoCalculator.js` or its tests.

## Verify
`npm test && npm run lint && npm run build`

Then manually test a buy of 10 @100, buy of 5 @150, sell of 12 @200; realised gain should be 1,100 and remaining basis 450.
