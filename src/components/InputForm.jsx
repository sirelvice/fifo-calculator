import { useState } from "react"
import { parseTransactions } from "../utils/parseTransactions"
import { calculateFIFO } from "../utils/fifoCalculator"

const blank = { date: new Date().toLocaleDateString("en-CA"), asset: "", currency: "USD", type: "buy", price: "", amount: "" }
const columns = ["date", "asset", "currency", "price", "type", "amount"]
const escapeCsv = value => String(value ?? "")
export default function InputForm({ onAdd, onImport, existing }) {
  const [form, setForm] = useState(blank)
  const [mode, setMode] = useState("manual")
  const [csv, setCsv] = useState("")
  const [error, setError] = useState("")
  const set = (key, value) => setForm(old => ({ ...old, [key]: value }))
  const submit = e => {
    e.preventDefault()
    const tx = { ...form, asset: form.asset.trim().toUpperCase(), currency: form.currency.trim().toUpperCase(), amount: form.type === "sell" ? `-${form.amount.replace(/^-/, "")}` : form.amount }
    const previous = calculateFIFO(existing).results
    const result = calculateFIFO([...existing, tx]).results.at(-1)
    if (result.error) { setError(result.error); return }
    // A new transaction must not invalidate any previously accepted row.
    if (previous.some(row => row.error)) { setError("Fix existing transaction errors before adding more."); return }
    onAdd(tx)
    setForm(old => ({ ...old, price: "", amount: "" }))
    setError("")
  }
  const importCsv = () => {
    try { const parsed = parseTransactions(csv); if (!parsed.length) throw new Error("CSV contains no transactions"); onImport(parsed); setError(""); setMode("manual") } catch (e) { setError(e.message) }
  }
  const fileUpload = async e => { const file = e.target.files?.[0]; if (!file) return; try { setCsv(await file.text()); setMode("csv"); setError("") } catch { setError("Could not read the selected file") } e.target.value = "" }
  const download = (template = false) => {
    const rows = template ? [{ date: "2026-01-01", asset: "BTC", currency: "USD", price: "100", type: "buy", amount: "10" }, { date: "2026-02-01", asset: "BTC", currency: "USD", price: "200", type: "sell", amount: "-5" }] : existing
    const content = [columns.join(","), ...rows.map(row => columns.map(key => escapeCsv(row[key])).join(","))].join("\r\n")
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a"); link.href = url; link.download = template ? "fifo-template.csv" : "fifo-transactions.csv"; link.click(); URL.revokeObjectURL(url)
  }
  return <div><div className="mode-tabs" role="group" aria-label="Entry method"><button type="button" className={mode === "manual" ? "selected" : ""} onClick={() => {setMode("manual");setError("")}}>Manual entry</button><button type="button" className={mode === "csv" ? "selected" : ""} onClick={() => {setMode("csv");setError("")}}>Import CSV</button></div>
    {mode === "manual" ? <form onSubmit={submit} className="entry-form"><div className="field-row"><label>Date<input type="date" required value={form.date} onChange={e => set("date", e.target.value)} /></label><label>Asset / ticker<input required placeholder="e.g. BTC, AAPL" value={form.asset} onChange={e => set("asset", e.target.value)} /></label></div><div className="field-row"><label>Transaction<select value={form.type} onChange={e => set("type", e.target.value)}><option value="buy">Buy</option><option value="sell">Sell</option></select></label><label>Currency<select value={form.currency} onChange={e => set("currency", e.target.value)}><option>USD</option><option>KES</option><option>EUR</option><option>GBP</option><option>AUD</option><option>CAD</option><option>JPY</option></select></label></div><div className="field-row"><label>Price per unit<input required type="number" inputMode="decimal" min="0.00000001" step="any" placeholder="0.00" value={form.price} onChange={e => set("price", e.target.value)} /></label><label>Quantity<input required type="number" inputMode="decimal" min="0.00000001" step="any" placeholder="0.00" value={form.amount} onChange={e => set("amount", e.target.value)} /></label></div><button className="primary-button" type="submit">Add transaction <span>→</span></button></form> : <div className="csv-mode"><label className="file-label">Choose CSV file<input type="file" accept=".csv,text/csv" onChange={fileUpload}/></label><label className="csv-label">Or paste CSV data<textarea rows="6" value={csv} onChange={e => setCsv(e.target.value)} placeholder="Date,Asset,Currency,Price,Type,Amount" /></label><p>Import replaces the current transaction list. Both the original 4-column format and 6-column format are accepted.</p><button type="button" className="primary-button" onClick={importCsv}>Import transactions <span>→</span></button></div>}
    {error && <div className="form-error" role="alert">{error}</div>}<div className="form-actions"><button type="button" className="text-button" onClick={() => download(true)}>↓ CSV template</button>{existing.length > 0 && <button type="button" className="text-button" onClick={() => download(false)}>↓ Export transactions</button>}</div>
  </div>
}
