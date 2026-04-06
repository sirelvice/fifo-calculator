import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

export default function Summary({ data }) {

  const chartData = data
    .filter(d => d.profit !== undefined)
    .reduce((acc, curr, i) => {
      const prev = acc[i - 1]?.profit || 0
      acc.push({
        index: i + 1,
        profit: prev + curr.profit
      })
      return acc
    }, [])

  if (chartData.length < 2) return null

  return (
    <div className="mt-6 bg-gray-900 p-4 rounded-2xl shadow-lg">
      <h2 className="text-lg mb-3">Cumulative Profit</h2>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData}>
          <XAxis dataKey="index" />
          <YAxis />
          <Tooltip />
          <Line 
            type="monotone" 
            dataKey="profit" 
            stroke="#4ade80" 
            strokeWidth={2} 
            dot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
