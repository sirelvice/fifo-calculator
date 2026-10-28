export function parseTransactions(input) {
  const lines = input
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!lines.length) throw new Error("Add transactions or upload a CSV file")
  const header = lines[0].split(",").map((x) => x.trim().toLowerCase())
  const required = ["date", "price", "type", "amount"]
  if (required.some((k) => !header.includes(k)))
    throw new Error("CSV must contain Date, Price, Type and Amount headers")
  const accepted = new Set([...required, "asset", "currency"])
  if (header.some((k) => !accepted.has(k)) || new Set(header).size !== header.length)
    throw new Error("CSV contains unknown or duplicate columns")
  return lines.slice(1).map((line, index) => {
    const values = line.split(",").map((x) => x.trim())
    if (values.length !== header.length)
      throw new Error(`CSV row ${index + 2}: expected ${header.length} columns`)
    return Object.fromEntries(header.map((key, i) => [key, values[i]]))
  })
}
