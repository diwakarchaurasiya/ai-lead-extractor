import { Request, Response } from "express";
import { Lead, ILead } from "../models/Lead";

const VALID_CRM_STATUSES = new Set([
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
]);

const VALID_DATA_SOURCES = new Set([
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
]);

function sanitizePhone(raw: string): string {
  return (raw || "").replace(/[\s\-().+]/g, "").trim();
}

function getLeadFieldValue(lead: Record<string, any>, primaryKey: string, alternateKeys: string[] = []): any {
  const keys = [primaryKey, ...alternateKeys];
  for (const key of keys) {
    if (lead[key] !== undefined && lead[key] !== null) {
      return lead[key];
    }
  }

  // Case-insensitive search on the object keys
  const lowerKeys = keys.map((k) => k.toLowerCase());
  for (const k of Object.keys(lead)) {
    if (lowerKeys.includes(k.toLowerCase()) && lead[k] !== undefined && lead[k] !== null) {
      return lead[k];
    }
  }
  return null;
}

function extractPhoneDetails(rawPhone: string, rawCountryCode?: string): { countryCode: string | null; mobile: string | null } {
  let cleaned = (rawPhone || "").replace(/[\s\-().]/g, "").trim(); // Keep + for now
  if (!cleaned) return { countryCode: rawCountryCode || null, mobile: null };

  let countryCode = rawCountryCode || "";
  let mobile = cleaned;

  // If mobile starts with +, separate the country code
  if (cleaned.startsWith("+")) {
    if (cleaned.startsWith("+91") && cleaned.length === 13) {
      countryCode = "+91";
      mobile = cleaned.substring(3);
    } else if (cleaned.startsWith("+1") && cleaned.length === 12) {
      countryCode = "+1";
      mobile = cleaned.substring(2);
    } else {
      const match = cleaned.match(/^\+(\d{1,3})(\d{10})$/);
      if (match) {
        countryCode = "+" + match[1];
        mobile = match[2];
      }
    }
  } else {
    // If it doesn't start with +, but is 12 digits starting with 91 (for India)
    if (cleaned.length === 12 && cleaned.startsWith("91")) {
      countryCode = "91";
      mobile = cleaned.substring(2);
    } else if (cleaned.length === 11 && cleaned.startsWith("1")) {
      countryCode = "1";
      mobile = cleaned.substring(1);
    }
  }

  // Final sanitize to strip + from mobile
  mobile = mobile.replace(/[\+]/g, "").trim();

  return {
    countryCode: countryCode || null,
    mobile: mobile || null,
  };
}

function normalizeCrmStatus(statusStr: string | null | undefined): ILead["crm_status"] {
  if (!statusStr) return null;
  const s = String(statusStr).trim().toUpperCase().replace(/[\s-]/g, "_");
  if (s === "GOOD_LEAD" || s === "GOOD_LEAD_FOLLOW_UP" || s === "FOLLOW_UP" || s === "FOLLOWUP") {
    return "GOOD_LEAD_FOLLOW_UP";
  }
  if (s === "DID_NOT_CONNECT" || s === "NO_CONNECT" || s === "NOT_CONNECTED" || s === "UNREACHABLE") {
    return "DID_NOT_CONNECT";
  }
  if (s === "BAD_LEAD" || s === "JUNK" || s === "SPAM" || s === "INVALID") {
    return "BAD_LEAD";
  }
  if (s === "SALE_DONE" || s === "SOLD" || s === "CLOSED" || s === "WON") {
    return "SALE_DONE";
  }
  return null;
}

function normalizeDataSource(sourceStr: string | null | undefined): ILead["data_source"] {
  if (!sourceStr) return null;
  const s = String(sourceStr).trim().toLowerCase().replace(/[\s-]/g, "_");
  if (s === "leads_on_demand" || s === "leadsondemand" || s === "leads") {
    return "leads_on_demand";
  }
  if (s === "meridian_tower" || s === "meridiantower" || s === "meridian") {
    return "meridian_tower";
  }
  if (s === "eden_park" || s === "edenpark" || s === "eden") {
    return "eden_park";
  }
  if (s === "varah_swamy" || s === "varahswamy" || s === "varah") {
    return "varah_swamy";
  }
  if (s === "sarjapur_plots" || s === "sarjapurplots" || s === "sarjapur") {
    return "sarjapur_plots";
  }
  return null;
}

function extractJsonChunk(text: string): string | null {
  let depth = 0;
  let inString = false;
  let escaped = false;
  let startIndex = -1;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (char === "{") {
      if (depth === 0 && startIndex === -1) startIndex = i;
      depth += 1;
    }

    if (char === "}") {
      depth -= 1;
      if (depth === 0 && startIndex !== -1) {
        return text.slice(startIndex, i + 1);
      }
    }
  }

  return null;
}

function normalizeJsonText(text: string): string {
  let cleaned = text;
  cleaned = cleaned.replace(/```(?:json)?\s*([\s\S]*?)```/g, "$1");
  cleaned = cleaned.replace(/`+/g, "");
  cleaned = cleaned.replace(/\r?\n/g, " ");
  cleaned = cleaned.replace(/\s*Output format:[^\n]*/gi, "");
  cleaned = cleaned.replace(/\s*Return valid JSON only\.[^\n]*/gi, "");
  cleaned = cleaned.replace(/\s*Do not include markdown or explanations\.[^\n]*/gi, "");
  cleaned = cleaned.trim();

  const chunk = extractJsonChunk(cleaned);
  return chunk || cleaned;
}

function repairJsonString(text: string): string {
  let repaired = text;
  repaired = repaired.replace(/,\s*([}\]])/g, "$1");
  repaired = repaired.replace(/}\s*{/g, "},{");
  repaired = repaired.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*:)/g, '$1"$2"$3');
  repaired = repaired.replace(/\s*\n\s*/g, " ");
  repaired = repaired.trim();
  return repaired;
}

function parseJsonSafely(text: string) {
  const cleaned = normalizeJsonText(text);

  try {
    return JSON.parse(cleaned);
  } catch (firstError) {
    const repaired = repairJsonString(cleaned);
    try {
      return JSON.parse(repaired);
    } catch (secondError) {
      const chunk = extractJsonChunk(repaired) || repaired;
      return JSON.parse(chunk);
    }
  }
}

function validateAndSanitizeLead(lead: Record<string, any>) {
  const rawStatus = getLeadFieldValue(lead, 'crm_status', ['crmstatus', 'status', 'lead_status', 'leadstatus']);
  const crm_status = normalizeCrmStatus(rawStatus);

  const rawSource = getLeadFieldValue(lead, 'data_source', ['datasource', 'source', 'lead_source', 'leadsource']);
  const data_source = normalizeDataSource(rawSource);

  const rawMobile = getLeadFieldValue(lead, 'mobile_without_country_code', ['mobile', 'mobile_number', 'mobilenumber', 'mobileno', 'mobile_no', 'phone', 'phone_number', 'phonenumber', 'phoneno', 'phone_no', 'contact_number', 'contactnumber', 'contact_no', 'contactno', 'cell', 'cell_phone', 'cellphone', 'cell_number', 'cellnumber', 'telephone', 'tel', 'number']);
  const rawCountryCode = getLeadFieldValue(lead, 'country_code', ['countrycode', 'country_phone_code', 'countryphonecode', 'dial_code', 'dialcode', 'code']);

  const { countryCode, mobile } = extractPhoneDetails(String(rawMobile || ""), String(rawCountryCode || ""));

  const name = getLeadFieldValue(lead, 'name', ['lead_name', 'leadname', 'full_name', 'fullname', 'first_name', 'firstname', 'customer', 'customer_name', 'customername', 'client', 'client_name', 'clientname', 'contact', 'contact_person', 'contactperson']);
  const email = getLeadFieldValue(lead, 'email', ['email_address', 'emailaddress', 'mail', 'email_id', 'emailid', 'mail_id', 'mailid']);
  const company = getLeadFieldValue(lead, 'company', ['company_name', 'companyname', 'organization', 'org', 'business', 'business_name', 'businessname']);
  const city = getLeadFieldValue(lead, 'city', ['town', 'location', 'area']);
  const state = getLeadFieldValue(lead, 'state', ['province', 'region']);
  const country = getLeadFieldValue(lead, 'country', ['nation']);
  const lead_owner = getLeadFieldValue(lead, 'lead_owner', ['leadowner', 'owner', 'assigned_to', 'assignedto', 'agent', 'sales_agent', 'salesagent']);
  const crm_note = getLeadFieldValue(lead, 'crm_note', ['crmnote', 'note', 'notes', 'remark', 'remarks', 'comment', 'comments', 'feedback']);
  const possession_time = getLeadFieldValue(lead, 'possession_time', ['possessiontime', 'possession', 'possession_date', 'possessiondate', 'time', 'timing']);
  const description = getLeadFieldValue(lead, 'description', ['desc', 'about', 'details', 'info', 'information']);

  return {
    name: name ? String(name).trim() : null,
    email: email ? String(email).trim().toLowerCase() : null,
    country_code: countryCode ? String(countryCode).trim() : null,
    mobile_without_country_code: mobile || null,
    company: company ? String(company).trim() : null,
    city: city ? String(city).trim() : null,
    state: state ? String(state).trim() : null,
    country: country ? String(country).trim() : null,
    lead_owner: lead_owner ? String(lead_owner).trim() : null,
    crm_status,
    crm_note: crm_note ? String(crm_note).trim() : null,
    data_source,
    possession_time: possession_time ? String(possession_time).trim() : null,
    description: description ? String(description).trim() : null,
  };
}

const MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
];

let currentModelIndex = 0;

async function callGemini(
  rows: Record<string, string>[],
  apiKey: string,
  model: string
): Promise<{ records: Record<string, any>[]; skipped: Record<string, any>[] }> {
  const systemPrompt = `You are a CRM data extraction engine.
Convert the provided CSV records into a JSON array of CRM leads.

Rules:
- Extract fields intelligently even if column names differ.
- For each record, map the extracted values to these exact keys:
  * name: (string or null) The lead's full name.
  * email: (string or null) The first valid email address found.
  * country_code: (string or null) The phone number's country code prefix (e.g., "91" or "+91").
  * mobile_without_country_code: (string or null) The mobile number without country code.
  * company: (string or null) The company/organization.
  * city: (string or null) City name.
  * state: (string or null) State name.
  * country: (string or null) Country name.
  * lead_owner: (string or null) Owner or sales agent.
  * crm_status: (string or null) CRM status. Strictly one of: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE (or null).
  * crm_note: (string or null) Notes or extra details. Append extra emails/phones here if multiple are found.
  * data_source: (string or null) Source. Must be one of: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots (or null).
  * possession_time: (string or null) Expected timing.
  * description: (string or null) General details.
- If data_source is uncertain, leave it blank (null).
- If a record has neither email nor mobile, skip it (put in skipped array).
- Return valid JSON only. Do not include markdown or explanations.

Output format:
{
  "records": [...],
  "skipped": [{ "reason": "...", "row": {...} }]
}`;

  const userContent = `Convert these CSV records:\n${JSON.stringify(rows, null, 2)}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\n${userContent}` }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 8192 },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errText}`);
  }

  const data: any = await response.json();
  console.log(`Gemini API response for ${model}:`, data);

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return parseJsonSafely(rawText);
}

async function callGeminiWithFallback(
  rows: Record<string, string>[],
  apiKey: string
): Promise<{ records: Record<string, any>[]; skipped: Record<string, any>[] }> {
  let lastError: any = null;
  const startIndex = currentModelIndex;

  for (let i = 0; i < MODELS.length; i++) {
    const idx = (startIndex + i) % MODELS.length;
    const model = MODELS[idx];
    console.log(`Attempting Gemini API call with model: ${model} (Index: ${idx})`);

    try {
      const result = await callGemini(rows, apiKey, model);
      currentModelIndex = idx; // update index to avoid retrying failed models
      return result;
    } catch (err: any) {
      console.warn(`Model ${model} (Index: ${idx}) failed:`, err.message || err);
      lastError = err;
    }
  }

  throw new Error(`All Gemini models failed. Last error: ${lastError?.message || lastError}`);
}

async function processBatch(
  rows: Record<string, string>[],
  apiKey: string
): Promise<{ records: Record<string, any>[]; skipped: Record<string, any>[] }> {
  return await callGeminiWithFallback(rows, apiKey);
}

export const processCsv = async (req: Request, res: Response) => {
  try {
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured on the server.",
      });
    }

    const { rows } = req.body;
    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: "No rows provided." });
    }


    const uploadedRows = rows.length;
    const BATCH_SIZE = 50;
    const batches: Record<string, string>[][] = [];
    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      batches.push(rows.slice(i, i + BATCH_SIZE));
    }

    let allRecords: Record<string, any>[] = [];
    let allSkipped: Record<string, any>[] = [];

    for (const batch of batches) {
      const result = await processBatch(batch, geminiKey);
      if (result.records) allRecords = allRecords.concat(result.records);
      if (result.skipped) allSkipped = allSkipped.concat(result.skipped);
    }

    const sanitized = allRecords.map(validateAndSanitizeLead);

    const toInsert = sanitized.filter((r) => r.email || r.mobile_without_country_code);
    const extraSkipped = sanitized
      .filter((r) => !r.email && !r.mobile_without_country_code)
      .map((r) => ({ reason: "No email or mobile after sanitization", row: r }));

    allSkipped = allSkipped.concat(extraSkipped);

    let savedLeads: any[] = [];
    if (toInsert.length > 0) {
      savedLeads = await Lead.insertMany(toInsert);
    }

    const importedCount = savedLeads.length;
    const rejectedCount = allSkipped.length;

    return res.status(200).json({
      uploaded: uploadedRows,
      accepted: importedCount,
      imported: importedCount,
      rejected: rejectedCount,
      skipped: rejectedCount,
      records: savedLeads,
      skippedRecords: allSkipped,
    });
  } catch (error: any) {
    console.error("processCsv error:", error);
    return res.status(500).json({
      error: error.message || "An unexpected error occurred during processing.",
    });
  }
};
