const number = (n) =>
  n === undefined ? "—" : Number(n).toLocaleString("en-US", { maximumFractionDigits: 8 })
const money = (n, c) =>
  n === undefined
    ? "—"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: c || "USD",
        maximumFractionDigits: 2,
      }).format(n)
export default function ResultsTable({ data, onRemove, onEdit, onSelect }) {
  if (!data.length)
    return (
      <div className="ledger-empty">
        <strong>Add your first transaction</strong>
        <p>Enter a buy above, or import a CSV file.</p>
      </div>
    )
  return (
    <>
      <div className="mobile-ledger">
        {data.map((r, i) => (
          <details className="mobile-transaction" key={i}>
            <summary>
              <span>
                <strong>{r.asset || "DEFAULT"}</strong> · {r.type}
                <small>
                  {r.date} · {number(r.amount)} units
                </small>
              </span>
              <span className={r.profit > 0 ? "positive" : r.profit < 0 ? "negative" : ""}>
                {r.type === "sell" ? money(r.profit, r.currency) : money(r.price, r.currency)}
                <small>{r.type === "sell" ? "Realised gain/loss" : "Unit price"}</small>
              </span>
            </summary>
            <div className="mobile-detail">
              <p>Quantity: {number(r.amount)}</p>
              <p>Price: {money(r.price, r.currency)}</p>
              {r.type === "sell" && (
                <>
                  <p>FIFO cost: {money(r.cost, r.currency)}</p>
                  <p>Proceeds: {money(r.revenue, r.currency)}</p>
                </>
              )}
              {r.error && <p className="row-error">{r.error}</p>}
              <div className="mobile-actions">
                <button
                  onClick={() => onEdit(i)}
                  aria-label={`Edit transaction ${i + 1}: ${r.asset} ${r.type}`}
                >
                  Edit
                </button>
                {r.type === "sell" && !r.error && (
                  <button
                    onClick={() => onSelect(i)}
                    aria-label={`View FIFO lots for transaction ${i + 1}: ${r.asset}`}
                  >
                    View lots
                  </button>
                )}
                <button
                  onClick={() => onRemove(i)}
                  aria-label={`Delete transaction ${i + 1}: ${r.asset} ${r.type}`}
                >
                  Delete
                </button>
              </div>
            </div>
          </details>
        ))}
      </div>
      <div className="table-scroll" role="region" aria-label="Transaction history" tabIndex={0}>
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Asset</th>
              <th>Type</th>
              <th className="numeric">Quantity</th>
              <th className="numeric">Price per unit</th>
              <th className="numeric">FIFO cost basis</th>
              <th className="numeric">Realised gain/loss</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r, i) => (
              <tr key={i} className={r.error ? "invalid-row" : ""}>
                <td>{r.date}</td>
                <td>
                  <span className="asset-name">{r.asset || "DEFAULT"}</span>
                  <small className="currency-label">{r.currency || "USD"}</small>
                </td>
                <td>{r.type}</td>
                <td className="numeric">{number(r.amount)}</td>
                <td className="numeric">{money(r.price, r.currency)}</td>
                <td className="numeric">{money(r.cost, r.currency)}</td>
                <td
                  className={`numeric ${r.profit > 0 ? "positive" : r.profit < 0 ? "negative" : ""}`}
                >
                  {r.error ? (
                    <span className="row-error">{r.error}</span>
                  ) : r.profit > 0 ? (
                    `+${money(r.profit, r.currency)}`
                  ) : (
                    money(r.profit, r.currency)
                  )}
                </td>
                <td className="actions-cell">
                  <button
                    onClick={() => onEdit(i)}
                    aria-label={`Edit transaction ${i + 1}: ${r.asset} ${r.type}`}
                  >
                    Edit
                  </button>
                  {r.type === "sell" && !r.error && (
                    <button
                      onClick={() => onSelect(i)}
                      aria-label={`View FIFO lots for transaction ${i + 1}: ${r.asset}`}
                    >
                      Lots
                    </button>
                  )}
                  <button
                    onClick={() => onRemove(i)}
                    aria-label={`Delete transaction ${i + 1}: ${r.asset} ${r.type}`}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
