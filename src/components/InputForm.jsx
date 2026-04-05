import { useState } from "react"

export default function InputForm({ onSubmit, onReset }) {
  const [text, setText] = useState("")

  const handleSubmit = () => {
    const lines = text.split("\n").filter(Boolean)

    const transactions = lines.map(line => {
      const [date, price, type, amount] = line.split(",")

      return {
        date,
        price: parseFloat(price),
        type: type.trim().toLowerCase(),
        amount: parseFloat(amount)
      }
    })

    onSubmit(transactions)
  }

  const handleReset = () => {
    setText("")
    onReset()
  }

  return (
    <div className="p-4 bg-gray-900 rounded-2xl shadow-lg">
      <textarea
        className="w-full h-40 p-3 rounded bg-black text-white placeholder-gray-500"
        placeholder="Date,Price,Type,Amount"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="flex gap-3 mt-3">
        <button
          onClick={handleSubmit}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 transition rounded-xl"
        >
          Calculate
        </button>

        <button
          onClick={handleReset}
          className="px-5 py-2 bg-gray-700 hover:bg-gray-600 transition rounded-xl"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
