import { useState } from "react"

export default function InputForm({ onSubmit }) {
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

  return (
    <div className="p-4 bg-gray-900 rounded-2xl">
      <textarea
        className="w-full h-40 p-2 rounded bg-black text-white"
        placeholder="Date,Price,Type,Amount"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        className="mt-2 px-4 py-2 bg-blue-600 rounded-xl"
      >
        Calculate
      </button>
    </div>
  )
}
