import { Schema, model } from "mongoose";

export interface ILead {
  name?: string | null;
  email?: string | null;
  country_code?: string | null;
  mobile_without_country_code?: string | null;
  company?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  lead_owner?: string | null;
  crm_status?: "GOOD_LEAD_FOLLOW_UP" | "DID_NOT_CONNECT" | "BAD_LEAD" | "SALE_DONE" | null;
  crm_note?: string | null;
  data_source?: "leads_on_demand" | "meridian_tower" | "eden_park" | "varah_swamy" | "sarjapur_plots" | null;
  possession_time?: string | null;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, trim: true, default: null },
    email: { type: String, trim: true, lowercase: true, default: null },
    country_code: { type: String, trim: true, default: null },
    mobile_without_country_code: { type: String, trim: true, default: null },
    company: { type: String, trim: true, default: null },
    city: { type: String, trim: true, default: null },
    state: { type: String, trim: true, default: null },
    country: { type: String, trim: true, default: null },
    lead_owner: { type: String, trim: true, default: null },
    crm_status: {
      type: String,
      enum: ["GOOD_LEAD_FOLLOW_UP", "DID_NOT_CONNECT", "BAD_LEAD", "SALE_DONE", null],
      default: null,
    },
    crm_note: { type: String, trim: true, default: null },
    data_source: {
      type: String,
      enum: ["leads_on_demand", "meridian_tower", "eden_park", "varah_swamy", "sarjapur_plots", null],
      default: null,
    },
    possession_time: { type: String, trim: true, default: null },
    description: { type: String, trim: true, default: null },
  },
  {
    timestamps: true,
  }
);

export const Lead = model<ILead>("Lead", LeadSchema);
