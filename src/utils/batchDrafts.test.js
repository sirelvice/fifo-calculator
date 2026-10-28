import test from "node:test"
import assert from "node:assert/strict"
import { validateDraft, validateBatch, replaceDraft } from "./batchDrafts.js"

const buy = {
  date: "2026-01-01",
  asset: "BTC",
  currency: "USD",
  type: "buy",
  price: "100",
  amount: "10",
}
const sell = { ...buy, date: "2026-02-01", type: "sell", price: "200", amount: "-5" }

test("draft requires valid positive price and quantity", () => {
  assert.equal(validateDraft(buy), null)
  assert.match(validateDraft({ ...buy, price: "0" }), /Price/)
  assert.match(validateDraft({ ...buy, asset: "" }), /asset/)
})

test("batch validation checks inventory and chronology against saved entries", () => {
  assert.equal(validateBatch([], [buy, sell]), null)
  assert.match(validateBatch([], [sell]), /Insufficient inventory/)
  assert.match(validateBatch([sell], [buy]), /Insufficient inventory/)
  assert.match(validateBatch([buy], [{ ...buy, date: "2025-01-01" }]), /chronological/)
})

test("editing a pending row preserves its position and other rows", () => {
  const edited = { ...buy, price: "150" }
  assert.deepEqual(replaceDraft([buy, sell], 0, edited), [edited, sell])
  assert.deepEqual(replaceDraft([buy], 5, edited), [buy])
})
