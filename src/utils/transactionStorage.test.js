import test from "node:test"
import assert from "node:assert/strict"
import { readTransactions, writeTransactions } from "./transactionStorage.js"

function memoryStorage(initial = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next
    },
  }
}

test("empty storage starts with no transactions", () => {
  assert.deepEqual(readTransactions("fifo", memoryStorage()), { transactions: [], warning: null })
})

test("valid transactions round-trip through browser storage", () => {
  const storage = memoryStorage()
  const rows = [{ date: "2026-01-01", asset: "BTC", type: "buy", amount: "2", price: "100" }]
  assert.equal(writeTransactions("fifo", rows, storage), null)
  assert.deepEqual(readTransactions("fifo", storage).transactions, rows)
})

test("corrupt storage warns without overwriting the original", () => {
  const storage = memoryStorage("{invalid json")
  assert.deepEqual(readTransactions("fifo", storage).transactions, [])
  assert.match(readTransactions("fifo", storage).warning, /could not be loaded/)
  assert.equal(storage.getItem("fifo"), "{invalid json")
})

test("non-array storage data is rejected", () => {
  assert.match(
    readTransactions("fifo", memoryStorage('{"bad":true}')).warning,
    /could not be loaded/,
  )
})

test("blocked storage reads and writes report errors", () => {
  const storage = {
    getItem() {
      throw new Error("SecurityError")
    },
    setItem() {
      throw new Error("QuotaExceededError")
    },
  }
  assert.match(readTransactions("fifo", storage).warning, /could not be loaded/)
  assert.match(writeTransactions("fifo", [], storage), /Could not save/)
})
