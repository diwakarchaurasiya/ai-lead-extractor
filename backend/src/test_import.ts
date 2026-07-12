import mongoose from "mongoose";
import { Lead } from "./models/Lead";

async function run() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect("mongodb://127.0.0.1:27017/groweasy_crm");
    console.log("Connected. Counting current leads...");
    const countBefore = await Lead.countDocuments();
    console.log(`Current leads count: ${countBefore}`);

    console.log("Sending mock rows to running Express backend API (port 5000)...");
    const response = await fetch("http://127.0.0.1:5000/api/process-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rows: [
          {
            "Full Name": "Test Alice Johnson",
            "Email Address": "alice.test@example.com",
            "Mobile Number": "+91 98765 43210",
            "Company Name": "TechCorp",
            "City": "Mumbai",
            "State": "Maharashtra",
            "Country": "India",
            "Remarks": "Interested in Premium",
            "Source": "leads_on_demand"
          },
          {
            "Full Name": "Test Liam O'Brien",
            "Company Name": "O'Brien Co",
            "Remarks": "No contact details - should skip"
          }
        ]
      })
    });

    const data: any = await response.json();
    console.log("Response from server:", JSON.stringify(data, null, 2));

    const countAfter = await Lead.countDocuments();
    console.log(`Leads count after import: ${countAfter}`);

    const savedLeads = await Lead.find({ email: "alice.test@example.com" });
    console.log("Saved Alice details in MongoDB:", JSON.stringify(savedLeads, null, 2));

    await mongoose.disconnect();
    console.log("Done verification.");
  } catch (err) {
    console.error("Test failed:", err);
  }
}

run();
