"use client";

import {
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Database,
} from "lucide-react";
import { useState } from "react";

interface Lead {
  id?: string;
  name?: string | null;
  email?: string | null;
  mobile_without_country_code?: string | null;
  country_code?: string | null;
  company?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  lead_owner?: string | null;
  crm_status?: string | null;
  crm_note?: string | null;
  data_source?: string | null;
  possession_time?: string | null;
  description?: string | null;
  created_at?: string | null;
}

interface SkippedRecord {
  reason?: string;
  row?: Record<string, unknown>;
}

interface ResultTableProps {
  uploaded: number;
  accepted: number;
  imported: number;
  rejected: number;
  skipped: number;
  records: Lead[];
  skippedRecords: SkippedRecord[];
}

const STATUS_COLORS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DID_NOT_CONNECT: "bg-amber-50 text-amber-700 border-amber-200",
  BAD_LEAD: "bg-red-50 text-red-700 border-red-200",
  SALE_DONE: "bg-blue-50 text-blue-700 border-blue-200",
};

const LEAD_COLS: { key: keyof Lead; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "mobile_without_country_code", label: "Mobile" },
  { key: "company", label: "Company" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "country", label: "Country" },
  { key: "crm_status", label: "Status" },
  { key: "data_source", label: "Source" },
  { key: "lead_owner", label: "Owner" },
];

function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <span className="text-gray-300">—</span>;
  const cls =
    STATUS_COLORS[status] || "bg-gray-100 text-gray-600 border-gray-200";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cls} whitespace-nowrap`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

export default function ResultTable({
  uploaded,
  accepted,
  imported,
  rejected,
  skipped,
  records,
  skippedRecords,
}: ResultTableProps) {
  const [showSkipped, setShowSkipped] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#5D2E46]/10">
              <Database className="w-5 h-5 text-[#5D2E46]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{uploaded}</p>
              <p className="text-xs text-gray-500 mt-0.5">Rows Uploaded</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{accepted}</p>
              <p className="text-xs text-gray-500 mt-0.5">Rows Accepted</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-50">
              <XCircle className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{rejected}</p>
              <p className="text-xs text-gray-500 mt-0.5">Rows Rejected</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#5D2E46]/10">
              <CheckCircle className="w-5 h-5 text-[#5D2E46]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{imported}</p>
              <p className="text-xs text-gray-500 mt-0.5">Leads Imported</p>
            </div>
          </div>
        </div>
      </div>

      {records.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Imported Leads
          </h3>
          <div className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto overflow-y-auto max-h-[400px]">
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#5D2E46]">
                    {LEAD_COLS.map((c) => (
                      <th
                        key={c.key}
                        className="px-4 py-3 text-left font-semibold text-white whitespace-nowrap border-r border-[#4a2439] last:border-r-0"
                      >
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec, ri) => (
                    <tr
                      key={rec.id || ri}
                      className={`${ri % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-[#5D2E46]/5 transition-colors`}
                    >
                      {LEAD_COLS.map((c) => (
                        <td
                          key={c.key}
                          className="px-4 py-2.5 text-gray-700 whitespace-nowrap border-r border-gray-100 last:border-r-0 max-w-[180px] truncate"
                        >
                          {c.key === "crm_status" ? (
                            <StatusBadge status={rec[c.key]} />
                          ) : (
                            rec[c.key] || (
                              <span className="text-gray-300">—</span>
                            )
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {skippedRecords.length > 0 && (
        <div>
          <button
            onClick={() => setShowSkipped((v) => !v)}
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#5D2E46] transition-colors"
          >
            {showSkipped ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            {showSkipped ? "Hide" : "Show"} {skippedRecords.length} skipped row
            {skippedRecords.length !== 1 ? "s" : ""}
          </button>
          {showSkipped && (
            <div className="mt-3 rounded-2xl border border-amber-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto overflow-y-auto max-h-[280px]">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-amber-50">
                      <th className="px-4 py-3 text-left font-semibold text-amber-700 border-r border-amber-200 whitespace-nowrap">
                        Reason
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-amber-700 whitespace-nowrap">
                        Raw Data
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {skippedRecords.map((rec, ri) => (
                      <tr
                        key={ri}
                        className={`${ri % 2 === 0 ? "bg-white" : "bg-amber-50/30"} hover:bg-amber-50/50 transition-colors`}
                      >
                        <td className="px-4 py-2.5 text-amber-700 border-r border-amber-100 whitespace-nowrap">
                          {rec.reason || "Unknown"}
                        </td>
                        <td className="px-4 py-2.5 text-gray-500 font-mono max-w-[400px] truncate">
                          {JSON.stringify(rec.row || {})}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
