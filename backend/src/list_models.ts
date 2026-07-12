const dotenv = require("dotenv");
dotenv.config();
async function run() {
  const apiKey = process.env.GEMINI_API_KEY;


  try {
    console.log("Listing available models from Gemini API...");
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!res.ok) {
      console.error(`Failed: ${res.status} ${await res.text()}`);
      return;
    }
    const data: any = await res.json();
    console.log("Available models:");
    data.models?.forEach((m: any) => {
      console.log(`- ${m.name} (${m.supportedGenerationMethods?.join(", ")})`);
    });
  } catch (err) {
    console.error("Error listing models:", err);
  }
}
run();
