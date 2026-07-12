"use client";

import { useState } from "react";
import { Database, Lock, Mail, Eye, EyeOff, Loader2, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginFormProps {
  onLoginSuccess: () => void;
}

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    // Simulate standard network delay for a premium feel
    setTimeout(() => {
      if (email === "admin@gmail.com" && password === "admin123") {
        localStorage.setItem("groweasy_session", "true");
        onLoginSuccess();
      } else {
        setError("Invalid email or password. Please use the demo credentials.");
        setLoading(false);
      }
    }, 850);
  };

  const handleAutofill = () => {
    setEmail("admin@gmail.com");
    setPassword("admin123");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center relative overflow-hidden px-4 py-12">
      {/* Decorative ambient background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#5D2E46]/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#5D2E46]/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-[440px] relative z-10">
        {/* Logo/Branding */}
        <div className="flex flex-col items-center mb-8 text-center animate-fade-in">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-[#5D2E46] shadow-lg shadow-[#5D2E46]/20 mb-4 transform hover:scale-105 transition-transform duration-300">
            <Database className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            GrowEasy CRM
          </h1>
          <p className="text-sm text-gray-500 mt-1.5">
            AI-Powered CSV Lead Extractor & Dashboard
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xl shadow-gray-100/50 p-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-gray-900">Sign In</h2>
            <p className="text-xs text-gray-400">
              Access your lead importer dashboard.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600 font-medium leading-relaxed flex items-start gap-2.5 animate-shake">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-semibold text-gray-700">
                Email Address
              </Label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-[#5D2E46] transition-colors">
                  <Mail className="w-4 h-4" />
                </span>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="pl-9 pr-4 h-10.5 rounded-xl border-gray-200 focus-visible:ring-[#5D2E46]/20 focus-visible:border-[#5D2E46] transition-all bg-gray-50/50 hover:bg-gray-50/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-semibold text-gray-700">
                Password
              </Label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-[#5D2E46] transition-colors">
                  <Lock className="w-4 h-4" />
                </span>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="pl-9 pr-10 h-10.5 rounded-xl border-gray-200 focus-visible:ring-[#5D2E46]/20 focus-visible:border-[#5D2E46] transition-all bg-gray-50/50 hover:bg-gray-50/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#5D2E46] hover:bg-[#4a2439] active:bg-[#3d1d2f] text-white text-sm font-semibold transition-all shadow-sm shadow-[#5D2E46]/10 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying account...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-150"></div>
          </div>

          {/* Demo Credentials Box */}
          <div className="bg-[#5D2E46]/5 border border-[#5D2E46]/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-[#5D2E46]" />
              <span className="text-xs font-bold text-[#5D2E46]">
                Demo Credentials
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-gray-600">
              <div className="flex justify-between items-center py-0.5">
                <span className="text-gray-400">Email:</span>
                <code className="bg-white/80 border border-gray-200/50 px-2 py-0.5 rounded font-mono text-[11px] text-gray-800 font-semibold select-all">
                  admin@gmail.com
                </code>
              </div>
              <div className="flex justify-between items-center py-0.5">
                <span className="text-gray-400">Password:</span>
                <code className="bg-white/80 border border-gray-200/50 px-2 py-0.5 rounded font-mono text-[11px] text-gray-800 font-semibold select-all">
                  admin123
                </code>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAutofill}
              disabled={loading}
              className="w-full py-2 rounded-lg bg-white border border-[#5D2E46]/20 hover:border-[#5D2E46]/50 hover:bg-[#5D2E46]/5 text-xs font-semibold text-[#5D2E46] transition-all flex items-center justify-center gap-1.5"
            >
              Auto-fill Demo Credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
