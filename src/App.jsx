import { useState } from "react"
import InputForm from "./components/InputForm"
import ResultsTable from "./components/ResultsTable"
import { calculateFIFO } from "./utils/fifoCalculator"

export default function App() {
  const [data, setData] = useState([])
  const [totalProfit, setTotalProfit] = useState(0)

  const handleSubmit = (transactions) => {
    const { results, totalProfit } = calculateFIFO(transactions)
    setData(results)
    setTotalProfit(totalProfit)
  }

  return (
    <div className="p-6 text-white bg-gray-950 min-h-screen">
      <h1 className="text-2xl mb-4">
        FIFO Cost Basis Calculator
      </h1>

      <InputForm onSubmit={handleSubmit} />

      {data.length > 0 && (
        <ResultsTable data={data} />
      )}
    </div>
  )
}
