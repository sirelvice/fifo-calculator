import { useEffect, useState } from "react"
import { parseTransactions } from "../utils/parseTransactions"
import { validateDraft, validateBatch, replaceDraft } from "../utils/batchDrafts"

const blank = {
  date: new Date().toLocaleDateString("en-CA"),
  asset: "",
  currency: "USD",
  type: "buy",
  price: "",
  amount: "",
}
const columns = ["date", "asset", "currency", "price", "type", "amount"]
const escapeCsv = (value) => {
  const text = String(value ?? "")
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}
export default function InputForm({
  onSave,
  onSaveBatch,
  onImport,
  existing,
  editing,
  onCancel,
  mode,
  onModeChange,
}) {
  const [form, setForm] = useState(blank)
  useEffect(() => {
    setForm(editing ? { ...editing, amount: String(Math.abs(Number(editing.amount))) } : blank)
    setError("")
  }, [editing])
  const [drafts, setDrafts] = useState([])
  const [draftEdit, setDraftEdit] = useState(null)
  const setMode = onModeChange
  const [csv, setCsv] = useState("")
  const [error, setError] = useState("")
  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }))
  const normalise = (item) => ({
    ...item,
    asset: item.asset.trim().toUpperCase(),
    currency: item.currency.trim().toUpperCase(),
    amount:
      item.type === "sell" ? `-${String(item.amount).replace(/^-/, "")}` : String(item.amount),
  })
  const addDraft = () => {
    const tx = normalise(form)
    const errorMessage = validateDraft(tx)
    if (errorMessage) {
      setError(errorMessage)
      return
    }
    if (draftEdit !== null) {
      setDrafts((old) => replaceDraft(old, draftEdit, tx))
      setDraftEdit(null)
    } else {
      setDrafts((old) => [...old, tx])
    }
    setForm((old) => ({ ...old, price: "", amount: "" }))
    setError("")
  }
  const editDraft = (index) => {
    const row = drafts[index]
    setForm({ ...row, amount: String(Math.abs(Number(row.amount))) })
    setDraftEdit(index)
    setError("")
  }
  const cancelDraftEdit = () => {
    setDraftEdit(null)
    setForm(blank)
    setError("")
  }
  const saveDrafts = () => {
    if (draftEdit !== null) {
      setError("Finish editing the pending row before saving the batch.")
      return
    }
    const failure = validateBatch(existing, drafts) || onSaveBatch(drafts)
    if (failure) {
      setError(failure)
      return
    }
    setDrafts([])
    setDraftEdit(null)
    setError("")
  }
  const submit = (e) => {
    e.preventDefault()
    if (draftEdit !== null) {
      addDraft()
      return
    }
    const tx = normalise(form)
    const failure = onSave(tx)
    if (failure) {
      setError(failure)
      return
    }
    setForm((old) => ({ ...old, price: "", amount: "" }))
    setError("")
  }
  const importCsv = () => {
    try {
      const parsed = parseTransactions(csv)
      if (!parsed.length) throw new Error("CSV contains no transactions")
      const failure = onImport(parsed)
      if (failure) throw new Error(failure)
      setError("")
      setMode("manual")
    } catch (e) {
      setError(e.message)
    }
  }
  const fileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setCsv(await file.text())
      setMode("csv")
      setError("")
    } catch {
      setError("Could not read the selected file")
    }
    e.target.value = ""
  }
  const download = (template = false) => {
    const rows = template
      ? [
          {
            date: "2026-01-01",
            asset: "BTC",
            currency: "USD",
            price: "100",
            type: "buy",
            amount: "10",
          },
          {
            date: "2026-02-01",
            asset: "BTC",
            currency: "USD",
            price: "200",
            type: "sell",
            amount: "-5",
          },
        ]
      : existing
    const content = [
      columns.join(","),
      ...rows.map((row) => columns.map((key) => escapeCsv(row[key])).join(",")),
    ].join("\r\n")
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = template ? "fifo-template.csv" : "fifo-transactions.csv"
    link.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div>
      <div className="mode-tabs" role="group" aria-label="Entry method">
        <button
          type="button"
          className={mode === "manual" ? "selected" : ""}
          aria-pressed={mode === "manual"}
          onClick={() => {
            setMode("manual")
            setError("")
          }}
        >
          Manual entry
        </button>
        <button
          type="button"
          className={mode === "csv" ? "selected" : ""}
          aria-pressed={mode === "csv"}
          onClick={() => {
            setMode("csv")
            setError("")
          }}
        >
          Import CSV
        </button>
      </div>
      {mode === "manual" ? (
        <form onSubmit={submit} className="entry-form">
          <div className="field-row">
            <label>
              Date
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </label>
            <label>
              Asset / ticker
              <input
                required
                placeholder="e.g. BTC, AAPL"
                value={form.asset}
                onChange={(e) => set("asset", e.target.value)}
              />
            </label>
          </div>
          <div className="field-row">
            <label>
              Transaction
              <select value={form.type} onChange={(e) => set("type", e.target.value)}>
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
            </label>
            <label>
              Currency
              <select value={form.currency} onChange={(e) => set("currency", e.target.value)}>
                <option>USD</option>
                <option>KES</option>
                <option>EUR</option>
                <option>GBP</option>
                <option>AUD</option>
                <option>CAD</option>
                <option>JPY</option>
              </select>
            </label>
          </div>
          <div className="field-row">
            <label>
              Price per unit
              <input
                required
                type="number"
                inputMode="decimal"
                min="0.00000001"
                step="any"
                placeholder="0.00"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
              />
            </label>
            <label>
              Quantity
              <input
                required
                type="number"
                inputMode="decimal"
                min="0.00000001"
                step="any"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => set("amount", e.target.value)}
              />
            </label>
          </div>
          <button className="primary-button" type="submit">
            {editing ? "Save changes" : draftEdit !== null ? "Update batch row" : "Add transaction"}{" "}
            <span>→</span>
          </button>
          {!editing && draftEdit === null && (
            <button type="button" className="secondary-button" onClick={addDraft}>
              Add to batch
            </button>
          )}
          {draftEdit !== null && (
            <button type="button" className="secondary-button" onClick={cancelDraftEdit}>
              Cancel batch edit
            </button>
          )}
          {editing && (
            <button type="button" className="text-button" onClick={onCancel}>
              Cancel edit
            </button>
          )}
        </form>
      ) : (
        <div className="csv-mode">
          <label className="file-label">
            Choose CSV file
            <input type="file" accept=".csv,text/csv" onChange={fileUpload} />
          </label>
          <label className="csv-label">
            Or paste CSV data
            <textarea
              rows="6"
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
              placeholder="Date,Asset,Currency,Price,Type,Amount"
            />
          </label>
          <p>
            Import replaces the current transaction list. Both the original 4-column format and
            6-column format are accepted.
          </p>
          <button type="button" className="primary-button" onClick={importCsv}>
            Import transactions <span>→</span>
          </button>
        </div>
      )}
      {mode === "manual" && drafts.length > 0 && !editing && (
        <section className="draft-batch" aria-label="Transactions waiting to be saved">
          <div className="batch-heading">
            <strong aria-live="polite">Ready to save ({drafts.length})</strong>
            <button type="button" className="primary-button" onClick={saveDrafts}>
              Save all {drafts.length}
            </button>
          </div>
          <div className="draft-list">
            {drafts.map((tx, i) => (
              <div className="draft-item" key={i}>
                <span>
                  {tx.date} · <strong>{tx.asset}</strong> · {tx.type} · {tx.amount} @ {tx.price}{" "}
                  {tx.currency}
                </span>
                <div className="draft-actions">
                  <button
                    type="button"
                    onClick={() => editDraft(i)}
                    aria-label={`Edit draft ${i + 1}: ${tx.asset} ${tx.type}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrafts((old) => old.filter((_, j) => i !== j))
                      if (draftEdit === i) cancelDraftEdit()
                      else if (draftEdit !== null && draftEdit > i) setDraftEdit(draftEdit - 1)
                    }}
                    aria-label={`Remove draft ${i + 1}: ${tx.asset} ${tx.type}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="batch-note">
            Review the order before saving. Purchases must come before sales that use them. Drafts
            are not saved until you select Save all. Add transaction saves the current row
            immediately.
          </p>
        </section>
      )}
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="form-actions">
        <button type="button" className="text-button" onClick={() => download(true)}>
          ↓ CSV template
        </button>
        {existing.length > 0 && (
          <button type="button" className="text-button" onClick={() => download(false)}>
            ↓ Export transactions
          </button>
        )}
      </div>
    </div>
  )
}
