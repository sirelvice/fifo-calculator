// Fixed-point arithmetic: up to eight decimal places for quantities and prices.
const SCALE = 100000000n
const decimal = (value, field) => {
  const s = String(value).trim()
  if (!/^(?:\d+)(?:\.\d{1,8})?$/.test(s))
    throw new Error(`${field} must be a non-negative number with at most 8 decimal places`)
  const [whole, fraction = ""] = s.split(".")
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(8, "0"))
}
const asNumber = (value) => Number(value) / Number(SCALE)
const money = (quantity, price) => (quantity * price) / SCALE
const validDate = (date) => {
  const s = String(date).trim()
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(s) ||
    Number.isNaN(Date.parse(`${s}T00:00:00Z`)) ||
    new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) !== s
  ) {
    throw new Error("Date must be a valid YYYY-MM-DD date")
  }
  return s
}

export function calculateFIFO(transactions) {
  if (!Array.isArray(transactions)) throw new Error("Transactions must be an array")
  const inventories = new Map()
  const results = []
  let totalProfit = 0n
  transactions.forEach((tx, index) => {
    const row = index + 1
    try {
      const date = validDate(tx.date)
      const type = String(tx.type || "")
        .trim()
        .toLowerCase()
      if (!["buy", "sell"].includes(type)) throw new Error("Type must be buy or sell")
      const asset = String(tx.asset || "DEFAULT")
        .trim()
        .toUpperCase()
      if (!asset) throw new Error("Asset is required")
      const currency = String(tx.currency || "USD")
        .trim()
        .toUpperCase()
      if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Currency must be a 3-letter code")
      const price = decimal(tx.price, "Price")
      const rawAmount = String(tx.amount).trim().replace(/^-/, "")
      const amount = decimal(rawAmount, "Amount")
      if (amount <= 0n) throw new Error("Amount must be greater than zero")
      if (price <= 0n) throw new Error("Price must be greater than zero")
      if (type === "buy" && String(tx.amount).trim().startsWith("-"))
        throw new Error("Buy amount cannot be negative")
      if (type === "sell" && String(tx.amount).trim().startsWith("+"))
        throw new Error("Do not prefix sell amount with +")
      const key = `${asset}:${currency}`
      const state = inventories.get(key) || { lots: [], lastDate: "" }
      if (date < state.lastDate)
        throw new Error(`Transactions for ${asset} (${currency}) must be chronological`)
      state.lastDate = date
      inventories.set(key, state)
      if (type === "buy") {
        state.lots.push({ date, remaining: amount, price })
        results.push({
          ...tx,
          date,
          type,
          asset,
          currency,
          amount: asNumber(amount),
          price: asNumber(price),
        })
        return
      }
      const available = state.lots.reduce((sum, lot) => sum + lot.remaining, 0n)
      if (amount > available)
        throw new Error(
          `Insufficient inventory: available ${asNumber(available)}, requested ${asNumber(amount)}`,
        )
      let left = amount
      let cost = 0n
      const lotsUsed = []
      for (const lot of state.lots) {
        if (left === 0n) break
        const used = left < lot.remaining ? left : lot.remaining
        if (used === 0n) continue
        const lotCost = money(used, lot.price)
        cost += lotCost
        lotsUsed.push({
          date: lot.date,
          amount: asNumber(used),
          price: asNumber(lot.price),
          cost: asNumber(lotCost),
        })
        lot.remaining -= used
        left -= used
      }
      state.lots = state.lots.filter((lot) => lot.remaining > 0n)
      const revenue = money(amount, price)
      const profit = revenue - cost
      totalProfit += profit
      results.push({
        ...tx,
        date,
        type,
        asset,
        currency,
        amount: -asNumber(amount),
        price: asNumber(price),
        cost: asNumber(cost),
        revenue: asNumber(revenue),
        profit: asNumber(profit),
        lotsUsed,
      })
    } catch (error) {
      results.push({ ...tx, error: `Row ${row}: ${error.message}` })
    }
  })
  const holdings = [...inventories.entries()].map(([key, state]) => ({
    asset: key.split(":")[0],
    currency: key.split(":")[1],
    amount: asNumber(state.lots.reduce((sum, lot) => sum + lot.remaining, 0n)),
    cost: asNumber(state.lots.reduce((sum, lot) => sum + money(lot.remaining, lot.price), 0n)),
  }))
  return { results, totalProfit: asNumber(totalProfit), holdings }
}
