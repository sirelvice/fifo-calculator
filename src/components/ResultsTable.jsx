export default function ResultsTable({ data }) {
  return (
    <table className="w-full mt-4 text-sm border-collapse">
      <thead>
        <tr className="text-left border-b border-gray-700">
          <th className="py-2">Date</th>
          <th>Type</th>
          <th>Amount</th>
          <th>Cost</th>
          <th>Revenue</th>
          <th>Profit</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} className="border-b border-gray-800 hover:bg-gray-900">
            <td className="py-2">{row.date}</td>
            <td>{row.type}</td>
            <td>{row.amount}</td>
            <td>{row.cost?.toFixed(2) || "-"}</td>
            <td>{row.revenue?.toFixed(2) || "-"}</td>
            <td className={
              row.profit > 0 ? "text-green-400" : "text-red-400"
            }>
              {row.profit?.toFixed(2) || row.error || "-"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
