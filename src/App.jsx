import { useMemo, useState } from "react"
import InputForm from "./components/InputForm"
import ResultsTable from "./components/ResultsTable"
import { calculateFIFO } from "./utils/fifoCalculator"
import "./App.css"

import { readTransactions, writeTransactions } from "./utils/transactionStorage"

const STORE = "fifo-transactions-v2"
const initial = readTransactions(STORE)
const fmt = (n, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(
    n,
  )
export default function App() {
  const [transactions, setTransactions] = useState(initial.transactions)
  const [notice, setNotice] = useState(initial.warning || "")
  const [noticeError, setNoticeError] = useState(Boolean(initial.warning))
  const [undo, setUndo] = useState(null)
  const [help, setHelp] = useState(false)
  const [entryMode, setEntryMode] = useState("manual")
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)
  const { results, holdings } = useMemo(() => calculateFIFO(transactions), [transactions])
  const currencies = [...new Set(results.filter((r) => !r.error).map((r) => r.currency))]
  const totals = currencies.map((currency) => {
    const sells = results.filter((r) => !r.error && r.currency === currency && r.type === "sell")
    return {
      currency,
      gain: sells.reduce((s, r) => s + r.profit, 0),
      proceeds: sells.reduce((s, r) => s + r.revenue, 0),
      basis: holdings.filter((h) => h.currency === currency).reduce((s, h) => s + h.cost, 0),
    }
  })
  const update = (next, message) => {
    const failure = writeTransactions(STORE, next)
    if (failure) {
      setNotice(failure)
      setNoticeError(true)
      return failure
    }
    setUndo(transactions)
    setTransactions(next)
    setNotice(message)
    setNoticeError(false)
    return null
  }
  const restore = () => {
    if (!undo) return
    const failure = writeTransactions(STORE, undo)
    if (failure) {
      setNotice(failure)
      setNoticeError(true)
      return
    }
    setTransactions(undo)
    setUndo(null)
    setNotice("Change undone")
    setNoticeError(false)
  }
  const save = (tx) => {
    const next =
      editing === null
        ? [...transactions, tx]
        : transactions.map((old, i) => (i === editing ? tx : old))
    const invalid = calculateFIFO(next).results.find((r) => r.error)
    if (invalid) return friendlyError(invalid.error)
    const failure = update(next, editing === null ? "Transaction saved" : "Transaction updated")
    if (failure) return failure
    setEditing(null)
    return null
  }
  const saveBatch = (rows) => {
    const next = [...transactions, ...rows]
    const invalid = calculateFIFO(next).results.find((r) => r.error)
    if (invalid) return friendlyError(invalid.error)
    return update(next, `${rows.length} transactions saved`)
  }
  const friendlyError = (message) => {
    const match = String(message).match(
      /Insufficient inventory: available ([\d.]+), requested ([\d.]+)/,
    )
    return match
      ? `This change would leave a sale of ${match[2]} units with only ${match[1]} available. Add or keep the earlier purchase first.`
      : message
  }
  const remove = (index) => {
    if (!window.confirm("Delete this transaction? FIFO values will be recalculated.")) return
    const next = transactions.filter((_, i) => i !== index)
    const invalid = calculateFIFO(next).results.find((r) => r.error)
    if (invalid) {
      setNotice(`Cannot delete: ${friendlyError(invalid.error)}`)
      setNoticeError(true)
      return
    }
    update(next, "Transaction deleted")
  }
  const importRows = (rows) => {
    const invalid = calculateFIFO(rows).results.find((r) => r.error)
    if (invalid) return invalid.error
    return update(rows, `${rows.length} transactions imported`)
  }
  const clear = () => {
    if (window.confirm("Delete all saved transactions?")) update([], "All transactions deleted")
  }
  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label="FIFO Calculator home">
            <span className="lot-logo" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>{" "}
            FIFO Calculator
          </a>
          <nav>
            <button
              onClick={() =>
                document.getElementById("transaction-form")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Add transaction
            </button>
            <button
              onClick={() => {
                setEntryMode("csv")
                document.getElementById("transaction-form")?.scrollIntoView({ behavior: "smooth" })
              }}
            >
              Import CSV
            </button>
            <button onClick={() => setHelp(!help)} aria-expanded={help} aria-controls="fifo-help">
              How FIFO works
            </button>
          </nav>
        </div>
      </header>
      <main className="main">
        {help && (
          <section className="help" id="fifo-help">
            <div>
              <strong>How FIFO works</strong>
              <p>
                Each buy creates a lot. When you sell, the oldest available units are sold first.
                Realised gain or loss equals sale proceeds minus the cost of those units. Results
                exclude fees and taxes.
              </p>
            </div>
            <button onClick={() => setHelp(false)} aria-label="Close help">
              ×
            </button>
          </section>
        )}
        {totals.length ? (
          totals.map((t) => (
            <section className="summary" key={t.currency} aria-label={`${t.currency} summary`}>
              <div>
                <span>Realised gain / loss · {t.currency}</span>
                <strong className={t.gain < 0 ? "negative" : "positive"}>
                  {t.gain > 0 ? "+" : ""}
                  {fmt(t.gain, t.currency)}
                </strong>
              </div>
              <div>
                <span>Sale proceeds</span>
                <strong>{fmt(t.proceeds, t.currency)}</strong>
              </div>
              <div>
                <span>Remaining cost basis</span>
                <strong>{fmt(t.basis, t.currency)}</strong>
              </div>
              <div>
                <span>Holdings</span>
                <p>
                  {holdings
                    .filter((h) => h.currency === t.currency && h.amount > 0)
                    .map(
                      (h) =>
                        `${h.amount.toLocaleString("en-US", { maximumFractionDigits: 8 })} ${h.asset}`,
                    )
                    .join(" · ") || "None"}
                </p>
              </div>
            </section>
          ))
        ) : (
          <div className="summary-empty">
            No transactions yet. Your realised gain, sale proceeds and cost basis will appear here.
          </div>
        )}
        <section id="transaction-form" className="form-section">
          <h2>{editing === null ? "Add transaction" : "Edit transaction"}</h2>
          <InputForm
            onSave={save}
            onSaveBatch={saveBatch}
            onImport={importRows}
            mode={entryMode}
            onModeChange={setEntryMode}
            existing={transactions}
            editing={editing === null ? null : transactions[editing]}
            onCancel={() => setEditing(null)}
          />
        </section>
        {notice && (
          <div
            className={`notice ${noticeError ? "notice-error" : ""}`}
            role={noticeError ? "alert" : "status"}
          >
            {notice}
            {undo && <button onClick={restore}>Undo</button>}
          </div>
        )}
        <section className="history">
          <div className="history-head">
            <h2>Transactions</h2>
            {transactions.length > 0 && (
              <button className="quiet" onClick={clear}>
                Clear all
              </button>
            )}
          </div>
          <ResultsTable
            data={results}
            onRemove={remove}
            onEdit={(i) => {
              setEditing(i)
              document.getElementById("transaction-form")?.scrollIntoView({ behavior: "smooth" })
            }}
            onSelect={setSelected}
          />
        </section>
        {selected !== null && results[selected]?.type === "sell" && (
          <section className="allocation">
            <div className="history-head">
              <h2>FIFO lot allocation</h2>
              <button className="quiet" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
            <p>
              Sale of {Math.abs(results[selected].amount)} {results[selected].asset} on{" "}
              {results[selected].date}
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Lot purchased</th>
                    <th>Quantity used</th>
                    <th>Unit cost</th>
                    <th>FIFO cost</th>
                  </tr>
                </thead>
                <tbody>
                  {results[selected].lotsUsed?.map((lot, i) => (
                    <tr key={i}>
                      <td>{lot.date}</td>
                      <td>{lot.amount}</td>
                      <td>{fmt(lot.price, results[selected].currency)}</td>
                      <td>{fmt(lot.cost, results[selected].currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              <strong>
                Realised gain / loss: {fmt(results[selected].profit, results[selected].currency)}
              </strong>
            </p>
          </section>
        )}
      </main>
    </div>
  )
}
