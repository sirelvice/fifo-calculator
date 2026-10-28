import { useMemo, useState } from "react"
import InputForm from "./components/InputForm"
import ResultsTable from "./components/ResultsTable"
import { calculateFIFO } from "./utils/fifoCalculator"
import "./App.css"

const STORE = "fifo-transactions-v2"
function loadTransactions() {
  try { const value = JSON.parse(localStorage.getItem(STORE) || "[]"); return Array.isArray(value) ? value : [] } catch { return [] }
}
const format = (n, currency = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(n)

export default function App() {
  const [transactions, setTransactions] = useState(loadTransactions)
  const [notice, setNotice] = useState("")
  const { results, holdings } = useMemo(() => calculateFIFO(transactions), [transactions])
  const errors = results.filter(row => row.error)
  const currencies = [...new Set(results.filter(row => !row.error).map(row => row.currency))]
  const totals = currencies.map(currency => {
    const rows = results.filter(row => !row.error && row.currency === currency && row.type === "sell")
    const owned = holdings.filter(row => row.currency === currency)
    return { currency, proceeds: rows.reduce((s, row) => s + row.revenue, 0), gain: rows.reduce((s, row) => s + row.profit, 0), basis: owned.reduce((s, row) => s + row.cost, 0), sells: rows.length }
  })
  const update = next => { setTransactions(next); localStorage.setItem(STORE, JSON.stringify(next)); setNotice("") }
  const add = tx => { update([...transactions, tx]); setNotice("Transaction added") }
  const remove = index => update(transactions.filter((_, i) => i !== index))
  const clear = () => { if (window.confirm("Clear all transactions saved in this browser?")) update([]) }
  return (
    <div className="app-shell">
      <header className="topbar"><div className="topbar-inner"><div className="brand"><span className="brand-mark">F<span>↗</span></span><span>fifo<span className="brand-light">calculator</span></span></div><span className="topbar-note">Private by design <span className="online-dot" /></span></div></header>
      <main className="workspace">
        <div className="intro"><div><div className="eyebrow">PORTFOLIO TOOLS <span className="eyebrow-separator">/</span> COST BASIS</div><h1>Know what you actually earned.</h1><p>Track buys and sells. Understand your cost basis with first-in, first-out calculations.</p></div><div className="intro-tag">FIFO METHOD <span>●</span></div></div>
        <div className="section-heading"><div><h2>Overview</h2><p>Calculated from your saved transactions</p></div><span className="quiet-label">{transactions.length} transactions</span></div>
        {totals.length ? totals.map(t => <div key={t.currency} className="currency-group"><div className="currency-heading">{t.currency} <span>Values are not converted between currencies</span></div><div className="stat-grid"><div className="stat"><span>Realised gain / loss</span><strong className={t.gain > 0 ? "positive" : t.gain < 0 ? "negative" : ""}>{format(t.gain,t.currency)}</strong><small>Across {t.sells} completed sales</small></div><div className="stat"><span>Sale proceeds</span><strong>{format(t.proceeds,t.currency)}</strong><small>Before transaction fees</small></div><div className="stat"><span>Remaining cost basis</span><strong>{format(t.basis,t.currency)}</strong><small>Unrealised holdings at cost</small></div></div></div>) : <div className="empty-overview">Add your first transaction to see your portfolio summary.</div>}
        <div className="content-grid"><section className="panel"><div className="panel-head"><div><h2>Add transaction</h2><p>Enter a buy or sell to update your ledger.</p></div><span className="panel-icon">＋</span></div><InputForm onAdd={add} onImport={update} existing={transactions} /><div className="privacy-note"><span>◈</span> Your transactions stay in this browser. Export a CSV to keep a backup.</div></section><section className="panel how-panel"><div className="panel-head"><div><h2>How FIFO works</h2><p>First in, first out</p></div><span className="panel-icon">↗</span></div><div className="explain"><div className="step"><span>01</span><p><b>Buy assets</b><small>Each purchase creates a lot at its purchase price.</small></p></div><div className="step"><span>02</span><p><b>Sell assets</b><small>The oldest available lots are used first.</small></p></div><div className="step"><span>03</span><p><b>See your gain</b><small>Sale proceeds minus the FIFO cost basis.</small></p></div></div><p className="fineprint">This calculator estimates gains before fees and taxes. Verify results independently before tax reporting.</p></section></div>
        <section className="ledger panel"><div className="ledger-head"><div><h2>Transaction history</h2><p>Your buys, sells and FIFO calculations</p></div>{transactions.length > 0 && <button className="text-button danger-text" onClick={clear}>Clear all</button>}</div>{errors.length > 0 && <div className="error-banner" role="alert">{errors.length} transaction{errors.length === 1 ? " has" : "s have"} an issue. Review the highlighted row{errors.length === 1 ? "" : "s"} below.</div>}<ResultsTable data={results} onRemove={remove} />{holdings.some(h => h.amount > 0) && <div className="holdings"><h3>Open positions</h3><div className="holdings-list">{holdings.filter(h => h.amount > 0).map(h => <div key={`${h.asset}-${h.currency}`}><span>{h.asset} <small>· {h.currency}</small></span><span>{h.amount.toLocaleString("en-US", { maximumFractionDigits: 8 })} units <small>· {format(h.cost,h.currency)} at cost</small></span></div>)}</div></div>}</section>
        {notice && <div className="sr-only" role="status">{notice}</div>}
        <footer>FIFO Calculator <span>·</span> Simple cost basis tracking for stocks and crypto</footer>
      </main>
    </div>
  )
}
