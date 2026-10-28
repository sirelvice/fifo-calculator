# Phase 1: FIFO reliability

## Changes
- FIFO is calculated independently for each asset and quote currency.
- Overselling is rejected before consuming any purchase lot.
- Strict dates, positive prices, quantities, and chronological ordering are checked.
- Fractional crypto quantities and prices are supported to 8 decimal places with fixed-point BigInt arithmetic.
- CSV parser no longer silently drops malformed rows; supports optional Asset and Currency columns.
- Sell results include `lotsUsed` to support a future lot breakdown UI.
- Automated tests cover partial lots, overselling, asset separation, fractional amounts, validation and CSV parsing.

## CSV format
`Date,Asset,Currency,Price,Type,Amount`

Old `Date,Price,Type,Amount` CSV files still work; they use `DEFAULT` asset and `USD` currency. Buys have positive quantities; sells can have negative quantities. Rows must be chronological per asset and currency.

## Run
`npm install`
`npm test`
`npm run dev`

## Known limits and next steps
- Values are stored to 8 decimal places. Very large values can exceed the safe JavaScript number range when results are converted for display. Add explicit magnitude checks and a decimal display formatter before production financial use.
- Financial amounts use truncation to 8 decimals, not exchange-specific fee/rounding rules.
- Fees, splits, transfers, short selling, and tax rules are not yet modelled.
- The existing total-profit summary adds currencies together without FX conversion. Use only one quote currency per calculation until a currency-specific summary is implemented.
- CSV input uses simple comma splitting and does not yet support quoted CSV fields.
- Errors are attached to rows; successful rows still calculate. Review errors before relying on totals.
- Persistence and the user interface are largely unchanged; later phases will address editable source transactions and per-asset summaries.
