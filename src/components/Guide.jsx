import { useState } from "react"

export default function Guide() {
  const [open, setOpen] = useState(false)

  return (
    <div className="mb-4">
      <button onClick={() => setOpen(!open)} className="text-sm text-blue-400 hover:underline">
        {open ? "Hide Guide" : "How to use this"}
      </button>

      {open && (
        <div className="mt-3 p-4 bg-gray-900 rounded-xl text-sm text-gray-300 space-y-3">
          <p>Enter transactions line by line like this:</p>

          <div className="bg-black p-3 rounded font-mono text-sm whitespace-pre">
            {`Date,Price,Type,Amount
2024-01-01,100,buy,10
2024-01-02,200,sell,-5`}
          </div>

          <div className="space-y-1">
            <p>
              <b>Buy</b> → positive amount
            </p>
            <p>
              <b>Sell</b> → negative amount
            </p>
            <p>Transactions must be in chronological order</p>
          </div>
        </div>
      )}
    </div>
  )
}
