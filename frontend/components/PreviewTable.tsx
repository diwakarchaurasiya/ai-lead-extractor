"use client";

interface PreviewTableProps {
  headers: string[];
  rows: string[][];
  totalRows: number;
}

export default function PreviewTable({ headers, rows, totalRows }: PreviewTableProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">CSV Preview</h3>
        <span className="text-xs text-gray-400">
          Showing {rows.length} of {totalRows} row{totalRows !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto overflow-y-auto max-h-[360px]">
          <table className="w-full text-xs border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#5D2E46]">
                {headers.map((h, i) => (
                  <th
                    key={i}
                    className="px-4 py-3 text-left font-semibold text-white whitespace-nowrap border-r border-[#4a2439] last:border-r-0"
                  >
                    {h || <span className="text-[#c899b3] italic">blank</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr
                  key={ri}
                  className={`${ri % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-[#5D2E46]/5 transition-colors`}
                >
                  {headers.map((_, ci) => (
                    <td
                      key={ci}
                      className="px-4 py-2.5 text-gray-700 whitespace-nowrap border-r border-gray-100 last:border-r-0 max-w-[200px] truncate"
                      title={row[ci] || ""}
                    >
                      {row[ci] || <span className="text-gray-300">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
