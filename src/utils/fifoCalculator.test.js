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

test("CSV accepts quoted headers, fields, CRLF and escaped quotes", () => {
  const rows = parseTransactions(
    '\uFEFF"Date","Asset","Currency","Price","Type","Amount"\r\n"2026-01-01","BTC","USD","100","buy","2"\r\n',
  )
  assert.equal(rows.length, 1)
  assert.equal(rows[0].asset, "BTC")
  assert.equal(rows[0].amount, "2")
  assert.equal(
    parseTransactions('Date,Price,Type,Amount\n"2026-01-01",10,buy,2')[0].date,
    "2026-01-01",
  )
})

test("CSV rejects malformed quotes and extra columns with useful row numbers", () => {
  assert.throws(
    () => parseTransactions('Date,Price,Type,Amount\n"2026-01-01,10,buy,2'),
    /row 2: unclosed/,
  )
  assert.throws(
    () => parseTransactions('Date,Price,Type,Amount\n"2026-01-01"oops,10,buy,2'),
    /row 2: unexpected text/,
  )
  assert.throws(
    () => parseTransactions("Date,Price,Type,Amount\n2026-01-01,10,buy,2,extra"),
    /row 2: expected 4/,
  )
  assert.throws(
    () => parseTransactions("Date,Price,Type,Amount,Amount\n2026-01-01,10,buy,2,2"),
    /duplicate columns/,
  )
})
