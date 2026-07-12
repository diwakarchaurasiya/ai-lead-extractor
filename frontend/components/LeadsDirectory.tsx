"use client";

import { useEffect, useState, useCallback } from "react";
import Papa from "papaparse";
import {
  Search,
  Filter,
  Download,
  Plus,
  Trash2,
  Loader2,
  RefreshCw,
  AlertCircle,
  Database,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AddLeadDialog from "./AddLeadDialog";

interface Lead {
  _id: string;
  name: string | null;
  email: string | null;
  country_code: string | null;
  mobile_without_country_code: string | null;
  company: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  lead_owner: string | null;
  crm_status:
    | "GOOD_LEAD_FOLLOW_UP"
    | "DID_NOT_CONNECT"
    | "BAD_LEAD"
    | "SALE_DONE"
    | null;
  crm_note: string | null;
  data_source:
    | "leads_on_demand"
    | "meridian_tower"
    | "eden_park"
    | "varah_swamy"
    | "sarjapur_plots"
    | null;
  possession_time: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

const CRM_STATUS_COLORS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DID_NOT_CONNECT: "bg-amber-50 text-amber-700 border-amber-200",
  BAD_LEAD: "bg-red-50 text-red-700 border-red-200",
  SALE_DONE: "bg-blue-50 text-blue-700 border-blue-200",
};

const STATUS_LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "Good Lead Follow Up",
  DID_NOT_CONNECT: "Did Not Connect",
  BAD_LEAD: "Bad Lead",
  SALE_DONE: "Sale Done",
};

const DATA_SOURCE_LABELS: Record<string, string> = {
  leads_on_demand: "Leads on Demand",
  meridian_tower: "Meridian Tower",
  eden_park: "Eden Park",
  varah_swamy: "Varah Swamy",
  sarjapur_plots: "Sarjapur Plots",
};

export default function LeadsDirectory() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");

  // Dialog State
  const [isAddOpen, setIsAddOpen] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      if (statusFilter) params.append("crm_status", statusFilter);
      if (sourceFilter) params.append("data_source", sourceFilter);

      const res = await fetch(`${backendUrl}/api/leads?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to fetch leads");
      }
      const data = await res.json();
      setLeads(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sourceFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads();
    }, 300); // Debounce search changes

    return () => clearTimeout(timer);
  }, [search, statusFilter, sourceFilter, fetchLeads]);

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
    try {
      const res = await fetch(`${backendUrl}/api/leads/${leadId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ crm_status: newStatus || null }),
      });

      if (!res.ok) {
        throw new Error("Failed to update status");
      }

      toast({
        title: "Status Updated",
        description: "Lead status was updated successfully.",
      });

      // Update local state
      setLeads((prevLeads) =>
        prevLeads.map((lead) =>
          lead._id === leadId
            ? {
                ...lead,
                crm_status: (newStatus || null) as Lead["crm_status"],
              }
            : lead,
        ),
      );
    } catch (err: any) {
      toast({
        title: "Error updating status",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (leadId: string) => {
    if (!confirm("Are you sure you want to delete this lead?")) return;

    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
    try {
      const res = await fetch(`${backendUrl}/api/leads/${leadId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete lead");
      }

      toast({
        title: "Lead Deleted",
        description: "The lead was removed from the CRM database.",
      });

      // Update local state
      setLeads((prevLeads) => prevLeads.filter((lead) => lead._id !== leadId));
    } catch (err: any) {
      toast({
        title: "Error deleting lead",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    if (leads.length === 0) {
      toast({
        title: "Nothing to export",
        description: "No leads are currently loaded in the list.",
        variant: "destructive",
      });
      return;
    }

    // Prepare data for export, mapping MongoDB records to clean columns
    const exportData = leads.map((lead) => ({
      Name: lead.name || "",
      Email: lead.email || "",
      "Country Code": lead.country_code || "",
      "Mobile Number": lead.mobile_without_country_code || "",
      Company: lead.company || "",
      City: lead.city || "",
      State: lead.state || "",
      Country: lead.country || "",
      Status: lead.crm_status ? STATUS_LABELS[lead.crm_status] : "Unassigned",
      Source: lead.data_source
        ? DATA_SOURCE_LABELS[lead.data_source]
        : "Unassigned",
      Owner: lead.lead_owner || "",
      "Possession Time": lead.possession_time || "",
      Notes: lead.crm_note || "",
      Description: lead.description || "",
      "Created At": new Date(lead.createdAt).toLocaleDateString(),
    }));

    const csvString = Papa.unparse(exportData);
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `groweasy_crm_leads_${Date.now()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Success",
      description: `Successfully exported ${leads.length} leads to CSV.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Directory Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Leads Directory</h2>
          <p className="text-sm text-gray-500 mt-1">
            Search, filter, edit lead statuses, and manage your contacts database.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export to CSV
          </button>

          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5D2E46] text-white text-xs font-semibold hover:bg-[#4a2439] transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Total Leads",
            value: leads.length,
            desc: "Ingested in database",
            borderColor: "border-[#5D2E46]",
            textColor: "text-[#5D2E46]",
          },
          {
            title: "Follow-Up List",
            value: leads.filter((l) => l.crm_status === "GOOD_LEAD_FOLLOW_UP").length,
            desc: "Identified as hot leads",
            borderColor: "border-emerald-500",
            textColor: "text-emerald-600",
          },
          {
            title: "Deals Closed",
            value: leads.filter((l) => l.crm_status === "SALE_DONE").length,
            desc: "Successful closed sales",
            borderColor: "border-blue-500",
            textColor: "text-blue-600",
          },
          {
            title: "Unique Sources",
            value: new Set(leads.map((l) => l.data_source).filter(Boolean)).size,
            desc: "Integrated channels",
            borderColor: "border-amber-500",
            textColor: "text-amber-600",
          },
        ].map((stat) => (
          <div
            key={stat.title}
            className={`bg-white p-5 rounded-2xl border-l-4 ${stat.borderColor} border-y border-r border-gray-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300`}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {stat.title}
            </p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-gray-900">
                {stat.value}
              </span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1">{stat.desc}</p>
          </div>
        ))}
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
          >
            <option value="">All CRM Statuses</option>
            <option value="GOOD_LEAD_FOLLOW_UP">Good Lead Follow Up</option>
            <option value="DID_NOT_CONNECT">Did Not Connect</option>
            <option value="BAD_LEAD">Bad Lead</option>
            <option value="SALE_DONE">Sale Done</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Database className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
          >
            <option value="">All Data Sources</option>
            <option value="leads_on_demand">Leads on Demand</option>
            <option value="meridian_tower">Meridian Tower</option>
            <option value="eden_park">Eden Park</option>
            <option value="varah_swamy">Varah Swamy</option>
            <option value="sarjapur_plots">Sarjapur Plots</option>
          </select>
        </div>
      </div>

      {/* Main Table Content */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-8 h-8 text-[#5D2E46] animate-spin" />
            <p className="text-xs text-gray-500">Loading leads database...</p>
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 max-w-lg mx-auto">
            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-red-800">
                Failed to load leads
              </p>
              <p className="text-xs text-red-600">{error}</p>
              <button
                onClick={fetchLeads}
                className="mt-2 text-xs font-semibold text-[#5D2E46] hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Retry
              </button>
            </div>
          </div>
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-xs font-semibold text-gray-700">
              No leads matched your search
            </p>
            <p className="text-[11px] text-gray-500">
              Try adjusting your filters or search keywords.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-gray-500">
              Showing {leads.length} lead{leads.length !== 1 ? "s" : ""}
            </div>

            <div className="rounded-xl border border-gray-150 overflow-hidden shadow-sm">
              <div className="overflow-x-auto overflow-y-auto max-h-[500px]">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 z-15 bg-[#5D2E46] text-white">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold border-r border-[#4a2439] whitespace-nowrap">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left font-semibold border-r border-[#4a2439] whitespace-nowrap">
                        Contact Info
                      </th>
                      <th className="px-4 py-3 text-left font-semibold border-r border-[#4a2439] whitespace-nowrap">
                        Company & Location
                      </th>
                      <th className="px-4 py-3 text-left font-semibold border-r border-[#4a2439] whitespace-nowrap">
                        CRM Status
                      </th>
                      <th className="px-4 py-3 text-left font-semibold border-r border-[#4a2439] whitespace-nowrap">
                        Source & Owner
                      </th>
                      <th className="px-4 py-3 text-left font-semibold border-r border-[#4a2439] whitespace-nowrap">
                        Notes
                      </th>
                      <th className="px-4 py-3 text-center font-semibold whitespace-nowrap w-[60px]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead, ri) => (
                      <tr
                        key={lead._id}
                        className={`${
                          ri % 2 === 0 ? "bg-white" : "bg-gray-50"
                        } hover:bg-[#5D2E46]/5 transition-colors border-b border-gray-100 last:border-b-0`}
                      >
                        {/* Name */}
                        <td className="px-4 py-3 text-gray-800 font-medium border-r border-gray-100 whitespace-nowrap">
                          {lead.name || (
                            <span className="text-gray-300">Unnamed Lead</span>
                          )}
                        </td>

                        {/* Contact Info */}
                        <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                          <div className="space-y-0.5">
                            {lead.email && (
                              <p className="text-gray-700 font-mono">
                                {lead.email}
                              </p>
                            )}
                            {lead.mobile_without_country_code ? (
                              <p className="text-gray-500 font-mono">
                                {lead.country_code ? `${lead.country_code} ` : ""}
                                {lead.mobile_without_country_code}
                              </p>
                            ) : (
                              !lead.email && (
                                <span className="text-gray-350">—</span>
                              )
                            )}
                          </div>
                        </td>

                        {/* Company & Location */}
                        <td className="px-4 py-3 border-r border-gray-100">
                          <div className="space-y-0.5">
                            {lead.company && (
                              <p className="text-gray-700 font-medium">
                                {lead.company}
                              </p>
                            )}
                            {(lead.city || lead.state || lead.country) && (
                              <p className="text-gray-500 text-[10px] truncate max-w-[180px]">
                                {[lead.city, lead.state, lead.country]
                                  .filter(Boolean)
                                  .join(", ")}
                              </p>
                            )}
                            {!lead.company &&
                              !lead.city &&
                              !lead.state &&
                              !lead.country && (
                                <span className="text-gray-300">—</span>
                              )}
                          </div>
                        </td>

                        {/* CRM Status */}
                        <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <select
                              value={lead.crm_status || ""}
                              onChange={(e) =>
                                handleStatusChange(lead._id, e.target.value)
                              }
                              className={`px-2 py-1 rounded-full text-[10px] font-semibold border ${
                                lead.crm_status
                                  ? CRM_STATUS_COLORS[lead.crm_status]
                                  : "bg-gray-50 text-gray-500 border-gray-200"
                              } focus:outline-none focus:ring-1 focus:ring-[#5D2E46] cursor-pointer`}
                            >
                              <option value="">Unassigned</option>
                              <option value="GOOD_LEAD_FOLLOW_UP">
                                Good Lead Follow Up
                              </option>
                              <option value="DID_NOT_CONNECT">
                                Did Not Connect
                              </option>
                              <option value="BAD_LEAD">Bad Lead</option>
                              <option value="SALE_DONE">Sale Done</option>
                            </select>
                          </div>
                        </td>

                        {/* Source & Owner */}
                        <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                          <div className="space-y-0.5">
                            {lead.data_source && (
                              <p className="text-gray-700 font-medium">
                                {DATA_SOURCE_LABELS[lead.data_source]}
                              </p>
                            )}
                            {lead.lead_owner ? (
                              <p className="text-gray-500 text-[10px]">
                                Owner: {lead.lead_owner}
                              </p>
                            ) : (
                              !lead.data_source && (
                                <span className="text-gray-300">—</span>
                              )
                            )}
                          </div>
                        </td>

                        {/* Notes */}
                        <td className="px-4 py-3 border-r border-gray-100 max-w-[200px] truncate">
                          {lead.crm_note ? (
                            <span className="text-gray-600" title={lead.crm_note}>
                              {lead.crm_note}
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>

                        {/* Delete Action */}
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <button
                            onClick={() => handleDelete(lead._id)}
                            className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-lg hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      <AddLeadDialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSuccess={fetchLeads}
      />
    </div>
  );
}
