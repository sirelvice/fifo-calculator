export default function ResultsTable({ data }) {
  return (
    <div className="mt-6 space-y-3">

      {/* Desktop Table */}
      <div className="hidden md:block">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-gray-700">
              <th className="py-2">Date</th>
              <th>Asset</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Cost</th>
              <th>Revenue</th>
              <th>Profit</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="border-b border-gray-800">
                <td className="py-2">{row.date}</td>
                <td>{row.asset || "DEFAULT"}</td>
                <td>{row.type}</td>
                <td>{row.amount}</td>
                <td>{row.cost?.toFixed(2) || "-"}</td>
                <td>{row.revenue?.toFixed(2) || "-"}</td>
                <td
                  className={
                    row.profit > 0
                      ? "text-green-400"
                      : row.profit < 0
                      ? "text-red-400"
                      : ""
                  }
                >
                  {row.profit !== undefined
                    ? row.profit.toFixed(2)
                    : row.error || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {data.map((row, i) => (
          <div key={i} className="bg-gray-900 p-4 rounded-xl shadow-md">
            <div className="flex justify-between mb-2">
              <span className="text-gray-400">Date</span>
              <span>{row.date}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Asset / Type</span>
              <span>{row.asset || "DEFAULT"} / {row.type}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Amount</span>
              <span>{row.amount}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Cost</span>
              <span>{row.cost?.toFixed(2) || "-"}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Revenue</span>
              <span>{row.revenue?.toFixed(2) || "-"}</span>
            </div>

            <div className="flex justify-between font-semibold mt-2">
              <span>Profit</span>
              <span
                className={
                  row.profit > 0
                    ? "text-green-400"
                    : row.profit < 0
                    ? "text-red-400"
                    : ""
                }
              >
                {row.profit !== undefined
                  ? row.profit.toFixed(2)
                  : row.error || "-"}
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
