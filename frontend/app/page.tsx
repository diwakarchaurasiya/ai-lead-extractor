"use client";

import { useState, useCallback, useEffect } from "react";
import Papa from "papaparse";
import {
  Upload,
  Database,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  FolderOpen,
  LogOut,
} from "lucide-react";
import UploadBox from "@/components/UploadBox";
import PreviewTable from "@/components/PreviewTable";
import ResultTable from "@/components/ResultTable";
import LeadsDirectory from "@/components/LeadsDirectory";
import LoginForm from "@/components/LoginForm";

type Step = "upload" | "preview" | "importing" | "result";
type Tab = "import" | "directory";

interface ImportResult {
  uploaded: number;
  accepted: number;
  imported: number;
  rejected: number;
  skipped: number;
  records: Record<string, unknown>[];
  skippedRecords: Record<string, unknown>[];
}

const PREVIEW_ROWS = 20;

const STEPS = [
  { id: "upload", label: "Upload" },
  { id: "preview", label: "Preview" },
  { id: "result", label: "Import" },
];

function StepIndicator({ current }: { current: Step }) {
  const active = current === "importing" ? "result" : current;
  const steps = STEPS;
  const activeIdx = steps.findIndex((s) => s.id === active);

  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => {
        const done = i < activeIdx;
        const isCurrent = i === activeIdx;
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-colors ${
                  done
                    ? "bg-[#5D2E46] text-white"
                    : isCurrent
                      ? "bg-[#5D2E46] text-white ring-4 ring-[#5D2E46]/20"
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
              </div>
              <span
                className={`text-xs font-medium hidden sm:block ${
                  isCurrent
                    ? "text-[#5D2E46]"
                    : done
                      ? "text-gray-600"
                      : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`w-8 sm:w-12 h-px mx-2 transition-colors ${done ? "bg-[#5D2E46]" : "bg-gray-200"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("import");
  const [step, setStep] = useState<Step>("upload");

  useEffect(() => {
    const session = localStorage.getItem("groweasy_session");
    setIsAuthenticated(session === "true");
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("groweasy_session");
    setIsAuthenticated(false);
  }, []);
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewRows, setPreviewRows] = useState<string[][]>([]);
  const [allRows, setAllRows] = useState<Record<string, string>[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importProgress, setImportProgress] = useState<string>("");

  const handleFileSelected = useCallback((f: File) => {
    setFile(f);
    setError(null);

    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const fields = results.meta.fields || [];
        setHeaders(fields);
        const data = results.data as Record<string, string>[];
        setAllRows(data);
        setTotalRows(data.length);

        const preview = data
          .slice(0, PREVIEW_ROWS)
          .map((row) => fields.map((h) => row[h] || ""));
        setPreviewRows(preview);
        setStep("preview");
      },
      error: (err) => {
        setError(`Failed to parse CSV: ${err.message}`);
      },
    });
  }, []);

  const handleClear = useCallback(() => {
    setFile(null);
    setHeaders([]);
    setPreviewRows([]);
    setAllRows([]);
    setTotalRows(0);
    setError(null);
    setStep("upload");
  }, []);

  const handleImport = useCallback(async () => {
    if (!allRows.length) return;
    setStep("importing");
    setError(null);
    setImportProgress("Sending to AI for processing...");

    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

    try {
      const batches = Math.ceil(allRows.length / 50);
      setImportProgress(
        `Processing ${allRows.length} rows in ${batches} batch${batches > 1 ? "es" : ""}...`,
      );

      const res = await fetch(`${backendUrl}/api/process-csv`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rows: allRows }),
      });

      const json = await res.json();

      if (!res.ok || json.error) {
        throw new Error(json.error || `Request failed (${res.status})`);
      }

      setImportResult(json);
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStep("preview");
    }
  }, [allRows]);

  const handleReset = useCallback(() => {
    handleClear();
    setImportResult(null);
    setImportProgress("");
  }, [handleClear]);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#5D2E46] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 right-0 -z-10 w-[600px] h-[600px] rounded-full bg-[#5D2E46]/3 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -z-10 w-[600px] h-[600px] rounded-full bg-indigo-500/2 blur-3xl pointer-events-none" />

      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/80 shadow-sm shrink-0 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#5D2E46]">
              <Database className="w-4.5 h-4.5 text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">
                GrowEasy CRM
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">AI CSV Importer</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {activeTab === "import" && step !== "upload" && (
              <StepIndicator current={step} />
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-300 transition-colors shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5 text-gray-400" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="border-t border-gray-100 bg-white/50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex gap-4">
            <button
              onClick={() => setActiveTab("import")}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all -mb-[1px] ${
                activeTab === "import"
                  ? "border-[#5D2E46] text-[#5D2E46]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Import Center
            </button>
            <button
              onClick={() => setActiveTab("directory")}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all -mb-[1px] ${
                activeTab === "directory"
                  ? "border-[#5D2E46] text-[#5D2E46]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Leads Directory
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 relative z-10">
        {activeTab === "import" ? (
          <div className="space-y-6">
            {step === "upload" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-[#5D2E46] to-[#7d3e5e] text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-md border border-[#5D2E46]/10">
                  {/* Subtle design overlays */}
                  <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-white/5 blur-xl pointer-events-none" />
                  <div className="absolute bottom-0 left-1/4 -mb-12 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />

                  <div className="relative z-10 max-w-xl space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-white/95 backdrop-blur-md">
                      ✨ Gemini AI Engine
                    </span>
                    <h2 className="text-2xl font-extrabold tracking-tight">
                      Import Leads with Zero Mapping
                    </h2>
                    <p className="text-xs text-white/80 leading-relaxed max-w-lg">
                      Upload any contact sheet. Our intelligence engine
                      dynamically maps headers, extracts phone country codes,
                      and parses contact properties directly into your CRM
                      database.
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
                  <UploadBox
                    onFileSelected={handleFileSelected}
                    selectedFile={file}
                    onClear={handleClear}
                  />

                  {error && (
                    <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-red-700">{error}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-400 -mt-1">
                    <span>Accepts any CSV with contact data</span>
                    <a
                      href="/sample-leads.csv"
                      download
                      className="text-[#5D2E46] hover:underline font-medium"
                    >
                      Download sample CSV
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    {[
                      {
                        title: "Flexible Headers",
                        desc: "Any column naming — AI figures out the mapping",
                      },
                      {
                        title: "50-Row Batches",
                        desc: "Large files processed reliably with retry logic",
                      },
                      {
                        title: "Saved to CRM",
                        desc: "Valid leads go straight into your GrowEasy database",
                      },
                    ].map((feat) => (
                      <div
                        key={feat.title}
                        className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-[#5D2E46] mt-1.5 shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-gray-800">
                            {feat.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {feat.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === "preview" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Preview CSV
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Review your data before sending to AI — {totalRows} row
                      {totalRows !== 1 ? "s" : ""} detected.
                    </p>
                  </div>
                  <button
                    onClick={handleReset}
                    className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Start over
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#5D2E46]/5 border border-[#5D2E46]/10">
                    <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#5D2E46]/10">
                      <Upload className="w-3.5 h-3.5 text-[#5D2E46]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#5D2E46] truncate">
                        {file?.name}
                      </p>
                      <p className="text-[11px] text-[#5D2E46]/60 mt-0.5">
                        {headers.length} column{headers.length !== 1 ? "s" : ""}{" "}
                        · {totalRows} rows
                      </p>
                    </div>
                  </div>

                  <PreviewTable
                    headers={headers}
                    rows={previewRows}
                    totalRows={totalRows}
                  />

                  {error && (
                    <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-red-700">{error}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <p className="text-xs text-gray-400">
                      Gemini AI will process all {totalRows} rows and extract
                      CRM fields.
                    </p>
                    <button
                      onClick={handleImport}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5D2E46] text-white text-sm font-semibold hover:bg-[#4a2439] transition-colors shadow-sm"
                    >
                      Confirm Import
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === "importing" && (
              <div className="flex flex-col items-center justify-center py-24 space-y-5">
                <div className="relative">
                  <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-[#5D2E46]/10">
                    <Loader2 className="w-7 h-7 text-[#5D2E46] animate-spin" />
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-semibold text-gray-800">
                    AI is extracting your leads...
                  </p>
                  <p className="text-sm text-gray-500">{importProgress}</p>
                </div>
                <div className="w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#5D2E46] rounded-full animate-[progress_2s_ease-in-out_infinite]"
                    style={{ width: "60%" }}
                  />
                </div>
              </div>
            )}

            {step === "result" && importResult && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Import Complete
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Your leads have been saved to GrowEasy CRM.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        handleReset();
                      }}
                      className="flex items-center gap-1.5 text-xs font-medium text-[#5D2E46] hover:text-[#4a2439] transition-colors border border-[#5D2E46]/30 hover:border-[#5D2E46] px-3 py-2 rounded-lg"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      New Import
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("directory");
                        handleReset();
                      }}
                      className="flex items-center gap-1.5 text-xs font-semibold text-white bg-[#5D2E46] hover:bg-[#4a2439] transition-colors px-3 py-2 rounded-lg shadow-sm"
                    >
                      View Directory
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                  <ResultTable
                    uploaded={importResult.uploaded}
                    accepted={importResult.accepted}
                    imported={importResult.imported}
                    rejected={importResult.rejected}
                    skipped={importResult.skipped}
                    records={importResult.records as never}
                    skippedRecords={importResult.skippedRecords as never}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <LeadsDirectory />
        )}
      </main>

      <footer className="border-t border-gray-200/80 bg-white/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 text-center text-xs text-gray-500">
          Built by{" "}
          <a
            href="https://diwakarfullstack.netlify.app/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#5D2E46] hover:underline"
          >
            Diwakar Chaurasiya
          </a>
        </div>
      </footer>
    </div>
  );
}
