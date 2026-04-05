import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

export default function Summary({ data }) {
  const chartData = data
    .filter(d => d.profit !== undefined)
    .map((d, i) => ({
      index: i + 1,
      profit: d.profit
    }))

  return (
    <div className="mt-6 bg-gray-900 p-4 rounded-2xl">
      <h2 className="text-lg mb-3">Profit Trend</h2>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <XAxis dataKey="index" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="profit" stroke="#4ade80" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
