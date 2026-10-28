// Parse RFC-style quoted CSV fields, including escaped quotes and embedded newlines.
function readCsv(input) {
  const rows = []
  let row = []
  let field = ""
  let quoted = false
  let closedQuote = false
  let line = 1
  let rowLine = 1

  const finishField = () => {
    row.push(field.trim())
    field = ""
    closedQuote = false
  }
  const finishRow = () => {
    finishField()
    if (row.some((value) => value !== "")) rows.push({ values: row, line: rowLine })
    row = []
    rowLine = line
  }

  const text = String(input).replace(/^\uFEFF/, "")
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        quoted = false
        closedQuote = true
      } else {
        field += char
        if (char === "\n") line++
      }
    } else if (char === ",") {
      finishField()
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++
      finishRow()
      line++
      rowLine = line
    } else if (char === '"' && !field.trim() && !closedQuote) {
      field = ""
      quoted = true
    } else if (closedQuote && char !== " " && char !== "\t") {
      throw new Error(`CSV row ${rowLine}: unexpected text after closing quote`)
    } else if (char === '"') {
      throw new Error(`CSV row ${rowLine}: unexpected quote`)
    } else if (!closedQuote) {
      field += char
    }
  }
  if (quoted) throw new Error(`CSV row ${rowLine}: unclosed quoted field`)
  if (field !== "" || row.length || closedQuote) finishRow()
  return rows
}

export function parseTransactions(input) {
  const rows = readCsv(input)
  if (!rows.length) throw new Error("Add transactions or upload a CSV file")
  const header = rows[0].values.map((x) => x.toLowerCase())
  const required = ["date", "price", "type", "amount"]
  if (required.some((key) => !header.includes(key)))
    throw new Error("CSV must contain Date, Price, Type and Amount headers")
  const accepted = new Set([...required, "asset", "currency"])
  if (header.some((key) => !accepted.has(key)) || new Set(header).size !== header.length)
    throw new Error("CSV contains unknown or duplicate columns")
  return rows.slice(1).map(({ values, line }) => {
    if (values.length !== header.length)
      throw new Error(`CSV row ${line}: expected ${header.length} columns`)
    return Object.fromEntries(header.map((key, index) => [key, values[index]]))
  })
}
