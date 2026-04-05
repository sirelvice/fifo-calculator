import { useState } from "react"

export default function Guide() {
  const [open, setOpen] = useState(false)

  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="text-sm text-blue-400 hover:underline"
      >
        {open ? "Hide Guide" : "How to use this"}
      </button>

      {open && (
        <div className="mt-2 p-4 bg-gray-900 rounded-xl text-sm text-gray-300">
          <p className="mb-2">
            Enter transactions in this format:
          </p>

          <pre className="bg-black p-3 rounded mb-3 whitespace-pre-line">
Date,Price,Type,Amount
2024-01-01,100,buy,10
2024-01-02,200,sell,-5
          </pre>

          <ul className="list-disc pl-5 space-y-1">
            <li><b>Buy</b> → positive amount</li>
            <li><b>Sell</b> → negative amount</li>
            <li>Transactions must be in chronological order</li>
          </ul>
        </div>
      )}
    </div>
  )
}
