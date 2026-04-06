import { useState } from "react"
import InputForm from "./components/InputForm"
import ResultsTable from "./components/ResultsTable"
import Summary from "./components/Summary"
import Guide from "./components/Guide"
import ParticlesBg from "./components/ParticlesBg"
import { calculateFIFO } from "./utils/fifoCalculator"

// ✅ Load from localStorage SAFELY (no useEffect needed)
const getInitialState = () => {
  try {
    const saved = localStorage.getItem("fifo-data")
    if (!saved) return { data: [], totalProfit: 0 }

    const parsed = JSON.parse(saved)
    return {
      data: parsed.data || [],
      totalProfit: parsed.totalProfit || 0
    }
  } catch {
    return { data: [], totalProfit: 0 }
  }
}

export default function App() {
  const initial = getInitialState()

  const [data, setData] = useState(initial.data)
  const [totalProfit, setTotalProfit] = useState(initial.totalProfit)

  const handleSubmit = (transactions) => {
    const { results, totalProfit } = calculateFIFO(transactions)

    setData(results)
    setTotalProfit(totalProfit)

    // ✅ Save immediately (no effect needed)
    localStorage.setItem(
      "fifo-data",
      JSON.stringify({ data: results, totalProfit })
    )
  }

  const handleReset = () => {
    setData([])
    setTotalProfit(0)
    localStorage.removeItem("fifo-data")

    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white flex justify-center p-6">
      
      {/* ✅ Particles background */}
      <ParticlesBg />

      <div className="w-full max-w-5xl relative z-10">

        <h1 className="text-3xl font-bold mb-6">
          FIFO Cost Basis Calculator
        </h1>

        <Guide />

        <InputForm onSubmit={handleSubmit} onReset={handleReset} />

        {data.length > 0 && (
          <>
            <div className="mt-6 text-lg font-semibold">
              Total Profit:
              <span
                className={
                  totalProfit > 0
                    ? "text-green-400 ml-2"
                    : totalProfit < 0
                    ? "text-red-400 ml-2"
                    : "ml-2"
                }
              >
                {totalProfit.toFixed(2)}
              </span>
            </div>

            <ResultsTable data={data} />
            <Summary data={data} />
          </>
        )}
      </div>
    </div>
  )
}
