import React, { useState, useEffect } from 'react';
import {
  Bot,
  Sparkles,
  Database,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { aiApi } from '../services/api';

export default function AIInsights() {
  const { datasetId, activeDataset, updateStepStatus, setChatOpen } = useDataset();

  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (datasetId) {
      loadInsights();
    }
  }, [datasetId]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const res = await aiApi.insights(datasetId);
      setInsights(res.data.insights);
      updateStepStatus('ai_insights', 'completed');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!datasetId) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Selected</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to view AI-powered data science insights.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>AI Analytical Insights & Interpretations</span>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              Powered by Google Gemini
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Grounded synthesis of dataset semantics, feature correlations, and data science recommendations.
          </p>
        </div>

        <button
          onClick={() => setChatOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition self-start sm:self-auto"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Ask Custom Questions</span>
        </button>
      </div>

      {loading ? (
        <div className="py-24 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
          <span>Synthesizing mathematical outputs into data science insights with Gemini...</span>
        </div>
      ) : insights ? (
        <div className="space-y-6">
          {/* Executive Overview Card */}
          <div className="bg-gradient-to-tr from-brand-50/90 via-indigo-50/50 to-white dark:from-slate-900 dark:via-brand-950/30 dark:to-slate-900 rounded-3xl p-8 border border-brand-200/80 dark:border-brand-900 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-500/25">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Domain Estimation: {insights.dataset_domain}
                </span>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Executive Scientific Summary
                </h2>
              </div>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-sans max-w-4xl">
              {insights.dataset_overview}
            </p>
          </div>

          {/* 3 Pillars: Observations, Warnings, Next Steps */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold text-xs uppercase tracking-wider">
                <BrainCircuit className="w-4 h-4" />
                <span>Key Observations</span>
              </div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                {insights.key_observations?.map((obs, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 flex-shrink-0" />
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Quality & Risk Warnings</span>
              </div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                {insights.quality_warnings?.map((warn, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                    <span>{warn}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                <span>Recommended Next Steps</span>
              </div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                {insights.recommended_first_steps?.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
