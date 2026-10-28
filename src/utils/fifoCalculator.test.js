import test from "node:test"
import assert from "node:assert/strict"
import { calculateFIFO } from "./fifoCalculator.js"
import { parseTransactions } from "./parseTransactions.js"
const tx = (date, type, amount, price, asset = "BTC") => ({ date, type, amount, price, asset })
test("FIFO consumes oldest lots and returns gain and remaining holdings", () => {
  const { results, totalProfit, holdings } = calculateFIFO([
    tx("2026-01-01", "buy", 10, 100),
    tx("2026-01-02", "buy", 5, 150),
    tx("2026-01-03", "sell", -12, 200),
  ])
  assert.equal(results[2].cost, 1300)
  assert.equal(results[2].revenue, 2400)
  assert.equal(totalProfit, 1100)
  assert.equal(holdings[0].amount, 3)
  assert.equal(results[2].lotsUsed.length, 2)
})
test("oversell does not consume inventory", () => {
  const { results, holdings } = calculateFIFO([
    tx("2026-01-01", "buy", 2, 10),
    tx("2026-01-02", "sell", -3, 20),
    tx("2026-01-03", "sell", -2, 20),
  ])
  assert.match(results[1].error, /Insufficient inventory/)
  assert.equal(results[2].cost, 20)
  assert.equal(holdings[0].amount, 0)
})
test("assets have separate inventories", () => {
  const { results } = calculateFIFO([
    tx("2026-01-01", "buy", 2, 100),
    tx("2026-01-01", "buy", 3, 50, "ETH"),
    tx("2026-01-02", "sell", -2, 200, "ETH"),
  ])
  assert.equal(results[2].cost, 100)
})
test("handles crypto fractions", () => {
  const { results } = calculateFIFO([
    tx("2026-01-01", "buy", "0.00000002", 100),
    tx("2026-01-02", "sell", "-0.00000001", 200),
  ])
  assert.equal(results[1].cost, 0.000001)
})
test("invalid dates, chronology and prices are errors", () => {
  const { results } = calculateFIFO([
    tx("2026-01-02", "buy", 2, 10),
    tx("2026-01-01", "buy", 1, 10),
    tx("2026-02-30", "buy", 1, 10),
    tx("2026-03-01", "buy", 1, -10),
  ])
  assert.ok(results.slice(1).every((x) => x.error))
})
test("CSV parser preserves rows and rejects malformed input", () => {
  assert.equal(parseTransactions("Date,Price,Type,Amount\n2026-01-01,10,buy,2").length, 1)
  assert.throws(() => parseTransactions("Date,Price,Type,Amount\n2026-01-01,10,buy"), /row 2/)
})
