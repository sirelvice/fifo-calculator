import { parseTransactions } from "../utils/parseTransactions"
import { useState } from "react"

export default function InputForm({ onSubmit, onReset }) {
  const [text, setText] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = () => {
    try {
      onSubmit(parseTransactions(text))
      setError("")
    } catch (err) {
      setError(err.message)
    }
  }

  const handleReset = () => {
    setText("")
    onReset()
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => setText(event.target.result)
    reader.readAsText(file)
  }

  const getToday = () => {
    const d = new Date()
    return d.toISOString().split("T")[0]
  }

  const downloadTemplate = () => {
    const today = getToday()

    const template = `Date,Asset,Currency,Price,Type,Amount
${today},BTC,USD,100,buy,10
${today},BTC,USD,200,sell,-5`

    const blob = new Blob([template], { type: "text/csv" })
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = "fifo_template.csv"
    a.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-4 bg-gray-900 rounded-2xl shadow-xl">
      <textarea
        className="w-full h-40 p-3 rounded bg-black text-white placeholder-gray-500"
        placeholder="Date,Price,Type,Amount"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {error && <p role="alert" className="mt-2 text-red-400">{error}</p>}
      <div className="flex flex-col gap-3 mt-3 sm:flex-row sm:flex-wrap">
        <button
          onClick={handleSubmit}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 active:scale-95 transition rounded-xl"
        >
          Calculate
        </button>

        <button
          onClick={handleReset}
          className="px-5 py-2 bg-gray-700 hover:bg-gray-600 active:scale-95 transition rounded-xl"
        >
          Reset
        </button>

        <label className="px-5 py-2 bg-purple-600 hover:bg-purple-500 active:scale-95 transition rounded-xl cursor-pointer text-center">
          Upload CSV
          <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
        </label>

        <button
          onClick={downloadTemplate}
          className="px-5 py-2 bg-green-600 hover:bg-green-500 active:scale-95 transition rounded-xl"
        >
          Download Template
        </button>
      </div>
    </div>
  )
}
