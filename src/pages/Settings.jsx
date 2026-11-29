import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Key,
  Cpu,
  Server,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  RefreshCw
} from 'lucide-react';
import axios from 'axios';

export default function Settings() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/health');
      setHealth(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <span>Platform Settings & Environment Configuration</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review backend engine connections, Gemini API integration, and security guardrails.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-600 flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Google Gemini API Configuration</h3>
              <p className="text-xs text-slate-400">Strictly managed through the Python backend environment.</p>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono border ${
            health?.api_key_configured
              ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
          }`}>
            {health?.api_key_configured ? 'API Key Active' : 'Placeholder Mode (Rule-based Fallback Active)'}
          </span>
        </div>

        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="font-bold text-slate-800 dark:text-slate-200 block">Security Guardrail Notice:</span>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              As required by security guidelines, API keys are <b>never exposed in React</b> or API responses. To update your key, edit <code className="font-mono bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border">backend/.env</code>:
            </p>
            <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto">
{`GEMINI_API_KEY=your_actual_api_key_here
GEMINI_MODEL=gemini-2.5-flash`}
            </pre>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-brand-500" /> Active Model
              </span>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">
                {health?.gemini_model || 'gemini-2.5-flash'}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Server className="w-3.5 h-3.5 text-emerald-500" /> Backend Host
              </span>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">
                127.0.0.1:8000 (FastAPI)
              </p>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={checkHealth}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Test Backend Health</span>
          </button>
        </div>
      </div>
    </div>
  );
}
