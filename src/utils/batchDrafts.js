import { calculateFIFO } from "./fifoCalculator.js"

export function validateDraft(row) {
  if (!row.date || !String(row.asset || "").trim()) return "Enter a date and asset."
  if (!["buy", "sell"].includes(row.type)) return "Choose Buy or Sell."
  // Validate date, precision, price and quantity without checking inventory yet.
  // Sales are stored as negative amounts, but the validation-only buy needs positive quantity.
  const check = { ...row, type: "buy", amount: String(row.amount).replace(/^-/, "") }
  const result = calculateFIFO([check]).results[0]
  if (result.error) return result.error.replace(/^Row 1: /, "")
  return null
}

export function validateBatch(existing, drafts) {
  if (!drafts.length) return "Add at least one transaction to the batch."
  const failure = calculateFIFO([...existing, ...drafts]).results.find((r) => r.error)
  return failure?.error || null
}

export function replaceDraft(drafts, index, row) {
  if (!Number.isInteger(index) || index < 0 || index >= drafts.length) return drafts
  return drafts.map((item, i) => (i === index ? row : item))
}
