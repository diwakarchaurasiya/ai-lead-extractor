"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface AddLeadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CRM_STATUSES = [
  { value: "GOOD_LEAD_FOLLOW_UP", label: "Good Lead Follow Up" },
  { value: "DID_NOT_CONNECT", label: "Did Not Connect" },
  { value: "BAD_LEAD", label: "Bad Lead" },
  { value: "SALE_DONE", label: "Sale Done" },
];

const DATA_SOURCES = [
  { value: "leads_on_demand", label: "Leads on Demand" },
  { value: "meridian_tower", label: "Meridian Tower" },
  { value: "eden_park", label: "Eden Park" },
  { value: "varah_swamy", label: "Varah Swamy" },
  { value: "sarjapur_plots", label: "Sarjapur Plots" },
];

export default function AddLeadDialog({
  isOpen,
  onClose,
  onSuccess,
}: AddLeadDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    country_code: "+91",
    mobile_without_country_code: "",
    company: "",
    city: "",
    state: "",
    country: "India",
    lead_owner: "",
    crm_status: "",
    crm_note: "",
    data_source: "",
    possession_time: "",
    description: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name.trim() &&
      !formData.email.trim() &&
      !formData.mobile_without_country_code.trim()
    ) {
      toast({
        title: "Validation Error",
        description: "Please provide at least a Name, Email, or Mobile Number.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

    try {
      const res = await fetch(`${backendUrl}/api/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          crm_status: formData.crm_status || null,
          data_source: formData.data_source || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to create lead");
      }

      toast({
        title: "Lead Created",
        description: "The lead has been manually added successfully.",
      });

      setFormData({
        name: "",
        email: "",
        country_code: "+91",
        mobile_without_country_code: "",
        company: "",
        city: "",
        state: "",
        country: "India",
        lead_owner: "",
        crm_status: "",
        crm_note: "",
        data_source: "",
        possession_time: "",
        description: "",
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      toast({
        title: "Error creating lead",
        description: err.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            Add New Lead Manually
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="email@example.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Code
                </label>
                <input
                  type="text"
                  name="country_code"
                  value={formData.country_code}
                  onChange={handleChange}
                  placeholder="+91"
                  className="w-full px-2 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Mobile Number
                </label>
                <input
                  type="text"
                  name="mobile_without_country_code"
                  value={formData.mobile_without_country_code}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Company
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Company Name"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. Bangalore"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                State
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="e.g. Karnataka"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Country
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="e.g. India"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Lead Owner
              </label>
              <input
                type="text"
                name="lead_owner"
                value={formData.lead_owner}
                onChange={handleChange}
                placeholder="Owner / Agent Name"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                CRM Status
              </label>
              <select
                name="crm_status"
                value={formData.crm_status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              >
                <option value="">Select Status</option>
                {CRM_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Data Source
              </label>
              <select
                name="data_source"
                value={formData.data_source}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              >
                <option value="">Select Source</option>
                {DATA_SOURCES.map((source) => (
                  <option key={source.value} value={source.value}>
                    {source.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Possession Time
              </label>
              <input
                type="text"
                name="possession_time"
                value={formData.possession_time}
                onChange={handleChange}
                placeholder="e.g. Immediate, 6 Months, etc."
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief lead description or requirement"
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                CRM Notes
              </label>
              <textarea
                name="crm_note"
                value={formData.crm_note}
                onChange={handleChange}
                placeholder="Any special remarks or updates"
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5D2E46]/20 focus:border-[#5D2E46] transition-all resize-none"
              />
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5D2E46] text-white text-xs font-semibold hover:bg-[#4a2439] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Lead
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
