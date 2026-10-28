export function readTransactions(key, storage = undefined) {
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(key)
    if (raw === null) return { transactions: [], warning: null }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) throw new Error("Invalid saved data")
    return { transactions: parsed, warning: null }
  } catch {
    return {
      transactions: [],
      warning:
        "Saved transactions could not be loaded. Existing browser data has not been changed. Export or recover your data before saving new transactions.",
    }
  }
}

export function writeTransactions(key, transactions, storage = undefined) {
  try {
    ;(storage ?? globalThis.localStorage).setItem(key, JSON.stringify(transactions))
    return null
  } catch {
    return "Could not save transactions to browser storage. No changes were made. Check browser storage permissions or available space."
  }
}
