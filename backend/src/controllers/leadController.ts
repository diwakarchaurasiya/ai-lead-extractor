import { Request, Response } from "express";
import { Lead } from "../models/Lead";

export const getLeads = async (req: Request, res: Response) => {
  try {
    const { search, crm_status, data_source } = req.query;

    const query: any = {};

    if (search) {
      const searchStr = String(search).trim();
      query.$or = [
        { name: { $regex: searchStr, $options: "i" } },
        { email: { $regex: searchStr, $options: "i" } },
        { mobile_without_country_code: { $regex: searchStr, $options: "i" } },
      ];
    }

    if (crm_status) {
      query.crm_status = crm_status === "null" ? null : crm_status;
    }

    if (data_source) {
      query.data_source = data_source === "null" ? null : data_source;
    }

    // Sort by newest leads first
    const leads = await Lead.find(query).sort({ createdAt: -1 });

    return res.status(200).json(leads);
  } catch (error: any) {
    console.error("getLeads error:", error);
    return res.status(500).json({ error: error.message || "Failed to fetch leads." });
  }
};

export const createLead = async (req: Request, res: Response) => {
  try {
    const leadData = req.body;

    // Validate that at least name, email, or mobile is provided
    if (!leadData.name && !leadData.email && !leadData.mobile_without_country_code) {
      return res.status(400).json({
        error: "At least one of Name, Email, or Mobile Number is required to create a lead.",
      });
    }

    // Clean data
    const newLead = new Lead({
      name: leadData.name ? String(leadData.name).trim() : null,
      email: leadData.email ? String(leadData.email).trim().toLowerCase() : null,
      country_code: leadData.country_code ? String(leadData.country_code).trim() : null,
      mobile_without_country_code: leadData.mobile_without_country_code
        ? String(leadData.mobile_without_country_code).replace(/[\s\-().+]/g, "").trim()
        : null,
      company: leadData.company ? String(leadData.company).trim() : null,
      city: leadData.city ? String(leadData.city).trim() : null,
      state: leadData.state ? String(leadData.state).trim() : null,
      country: leadData.country ? String(leadData.country).trim() : null,
      lead_owner: leadData.lead_owner ? String(leadData.lead_owner).trim() : null,
      crm_status: leadData.crm_status || null,
      crm_note: leadData.crm_note ? String(leadData.crm_note).trim() : null,
      data_source: leadData.data_source || null,
      possession_time: leadData.possession_time ? String(leadData.possession_time).trim() : null,
      description: leadData.description ? String(leadData.description).trim() : null,
    });

    const saved = await newLead.save();
    return res.status(201).json(saved);
  } catch (error: any) {
    console.error("createLead error:", error);
    return res.status(500).json({ error: error.message || "Failed to create lead." });
  }
};

export const updateLead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ error: "Lead not found." });
    }

    // Update fields if provided
    const fields = [
      "name",
      "email",
      "country_code",
      "mobile_without_country_code",
      "company",
      "city",
      "state",
      "country",
      "lead_owner",
      "crm_status",
      "crm_note",
      "data_source",
      "possession_time",
      "description",
    ];

    fields.forEach((field) => {
      if (updateData[field] !== undefined) {
        if (field === "email" && updateData[field]) {
          (lead as any)[field] = String(updateData[field]).trim().toLowerCase();
        } else if (field === "mobile_without_country_code" && updateData[field]) {
          (lead as any)[field] = String(updateData[field]).replace(/[\s\-().+]/g, "").trim();
        } else {
          (lead as any)[field] = updateData[field];
        }
      }
    });

    const updated = await lead.save();
    return res.status(200).json(updated);
  } catch (error: any) {
    console.error("updateLead error:", error);
    return res.status(500).json({ error: error.message || "Failed to update lead." });
  }
};

export const deleteLead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await Lead.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Lead not found." });
    }
    return res.status(200).json({ success: true, message: "Lead deleted successfully." });
  } catch (error: any) {
    console.error("deleteLead error:", error);
    return res.status(500).json({ error: error.message || "Failed to delete lead." });
  }
};
