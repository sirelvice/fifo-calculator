import { useState } from "react"
import InputForm from "./components/InputForm"
import ResultsTable from "./components/ResultsTable"
import Summary from "./components/Summary"
import Guide from "./components/Guide"
import { calculateFIFO } from "./utils/fifoCalculator"

export default function App() {
  const [data, setData] = useState([])
  const [totalProfit, setTotalProfit] = useState(0)

  const handleSubmit = (transactions) => {
    const { results, totalProfit } = calculateFIFO(transactions)
    setData(results)
    setTotalProfit(totalProfit)
  }

  const handleReset = () => {
    setData([])
    setTotalProfit(0)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white flex justify-center p-6">
      <div className="w-full max-w-5xl">

        <h1 className="text-3xl font-bold mb-4 tracking-tight">
          FIFO Cost Basis Calculator
        </h1>

        <Guide />

        <InputForm onSubmit={handleSubmit} onReset={handleReset} />

        {data.length > 0 && (
          <>
            <div className="mt-4 text-lg font-semibold">
              Total Profit:
              <span className={totalProfit > 0 ? "text-green-400 ml-2" : "text-red-400 ml-2"}>
                {totalProfit.toFixed(2)}
              </span>
            </div>

            <ResultsTable data={data} />
            <Summary data={data} totalProfit={totalProfit} />
          </>
        )}
      </div>
    </div>
  )
}
