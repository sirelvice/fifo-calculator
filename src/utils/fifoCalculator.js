export function calculateFIFO(transactions) {
  let queue = []
  let results = []
  let totalProfit = 0

  for (let tx of transactions) {
    if (tx.type === "buy") {
      queue.push({ ...tx })
      results.push({ ...tx })
    } else {
      let amountToSell = Math.abs(tx.amount)
      let cost = 0

      while (amountToSell > 0 && queue.length > 0) {
        let oldest = queue[0]

        let used = Math.min(oldest.amount, amountToSell)
        cost += used * oldest.price

        oldest.amount -= used
        amountToSell -= used

        if (oldest.amount === 0) queue.shift()
      }

      if (amountToSell > 0) {
        results.push({
          ...tx,
          error: "Insufficient inventory"
        })
        continue
      }

      let revenue = Math.abs(tx.amount) * tx.price
      let profit = revenue - cost
      totalProfit += profit

      results.push({
        ...tx,
        cost,
        revenue,
        profit
      })
    }
  }

  return { results, totalProfit }
}
