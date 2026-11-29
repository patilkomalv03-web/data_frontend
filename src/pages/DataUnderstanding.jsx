import React, { useState, useEffect } from 'react';
import {
  FileSearch,
  Bot,
  Sparkles,
  Layers,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  Edit3,
  Loader2,
  Database,
  RefreshCw,
  Hash,
  Key,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { understandingApi, aiApi } from '../services/api';

export default function DataUnderstanding() {
  const { datasetId, updateStepStatus } = useDataset();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [editingCol, setEditingCol] = useState(null);
  const [selectedType, setSelectedType] = useState('numerical');
  const [overrideMsg, setOverrideMsg] = useState(null);

  useEffect(() => {
    if (datasetId) {
      fetchUnderstanding();
    }
  }, [datasetId]);

  const fetchUnderstanding = async () => {
    setLoading(true);
    try {
      const res = await understandingApi.get(datasetId);
      setData(res.data);
      updateStepStatus('understanding', 'completed');
    } catch (err) {
      console.error('Understanding error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAIInsights = async () => {
    setAiLoading(true);
    try {
      const res = await aiApi.insights(datasetId);
      setAiInsights(res.data.insights);
      updateStepStatus('ai_insights', 'completed');
    } catch (err) {
      console.error('AI Insights error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleOverrideType = async (colName) => {
    try {
      await understandingApi.overrideType(datasetId, {
        column_name: colName,
        new_type: selectedType
      });
      setOverrideMsg(`Updated '${colName}' type to ${selectedType}`);
      setEditingCol(null);
      await fetchUnderstanding();
      setTimeout(() => setOverrideMsg(null), 3000);
    } catch (err) {
      console.error('Override failed:', err);
    }
  };

  if (!datasetId) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Selected</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to inspect structure and schema classifications.</p>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        <span className="text-xs font-semibold text-slate-500">Analyzing schema & feature distributions...</span>
      </div>
    );
  }

  const typeCounts = data.type_counts || {};

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Data Understanding & Schema Inference</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Structural health score, classified variable roles, identifier detection, and AI domain interpretation.
          </p>
        </div>

        <button
          onClick={handleGenerateAIInsights}
          disabled={aiLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition self-start sm:self-auto"
        >
          {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{aiInsights ? 'Re-generate AI Overview' : 'Generate AI Dataset Overview'}</span>
        </button>
      </div>

      {overrideMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{overrideMsg}</span>
        </div>
      )}

      {/* AI Overview Banner */}
      {aiInsights && (
        <div className="bg-gradient-to-r from-brand-50/80 via-indigo-50/50 to-purple-50/80 dark:from-brand-950/40 dark:via-slate-900 dark:to-purple-950/40 rounded-3xl p-6 border border-brand-200/80 dark:border-brand-900/60 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI-Powered Dataset Interpretation</h3>
                <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                  Domain: {aiInsights.dataset_domain}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-brand-200 dark:border-slate-700 text-slate-500">
              Inferred by Gemini
            </span>
          </div>

          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {aiInsights.dataset_overview}
          </p>

          <div className="grid sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-brand-100 dark:border-brand-900">
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 block mb-1">Key Observations</span>
              <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                {aiInsights.key_observations?.map((obs, i) => (
                  <li key={i}>{obs}</li>
                ))}
              </ul>
            </div>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-brand-100 dark:border-brand-900">
              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 block mb-1">Quality Warnings</span>
              <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                {aiInsights.quality_warnings?.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </div>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-brand-100 dark:border-brand-900">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 block mb-1">Recommended Actions</span>
              <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                {aiInsights.recommended_first_steps?.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Structural Schema Breakdown Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-medium text-slate-400">Quality Score</span>
          <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">{data.quality_score} / 100</p>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-medium text-slate-400">Numerical</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">{typeCounts.numerical || 0}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-medium text-slate-400">Categorical</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">{typeCounts.categorical || 0}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-medium text-slate-400">Boolean</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">{typeCounts.boolean || 0}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-medium text-slate-400">Identifiers</span>
          <p className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">{typeCounts.identifiers || 0}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-medium text-slate-400">Constants</span>
          <p className="text-xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">{typeCounts.constants || 0}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-medium text-slate-400">High Cardinality</span>
          <p className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">{typeCounts.high_cardinality || 0}</p>
        </div>
      </div>

      {/* Feature Attributes Table matching Section 7 */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Feature Health & Schema Classifications</h3>
          <span className="text-xs text-slate-400">{data.columns?.length} features evaluated</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                <th className="py-3 px-4">Feature Name</th>
                <th className="py-3 px-4">Classified Type</th>
                <th className="py-3 px-4">Unique Values</th>
                <th className="py-3 px-4">Missing Values</th>
                <th className="py-3 px-4">Sample Values</th>
                <th className="py-3 px-4">Suggested Role</th>
                <th className="py-3 px-4">Potential Issues</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
              {data.columns?.map((col) => (
                <tr key={col.column_name} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    {col.column_name}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {col.effective_type}
                    </span>
                    {col.user_override && (
                      <span className="ml-1 text-[10px] text-brand-600 dark:text-brand-400 font-bold">(manual)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono">{col.unique_count?.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    {col.missing_count > 0 ? (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold font-mono">
                        {col.missing_count} ({col.missing_percentage}%)
                      </span>
                    ) : (
                      <span className="text-slate-400">0 (0%)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 max-w-xs truncate">
                    {col.sample_values?.join(', ')}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      col.suggested_role === 'Identifier'
                        ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                        : col.suggested_role === 'Feature'
                        ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                    }`}>
                      {col.suggested_role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {col.potential_issues?.length > 0 ? (
                      <div className="space-y-0.5">
                        {col.potential_issues.map((iss, i) => (
                          <div key={i} className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                            <span>{iss}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-emerald-500 flex items-center gap-1 text-[11px]">
                        <CheckCircle className="w-3 h-3" /> Healthy
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {editingCol === col.column_name ? (
                      <div className="flex items-center gap-1 justify-end">
                        <select
                          value={selectedType}
                          onChange={(e) => setSelectedType(e.target.value)}
                          className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-xs px-1 py-0.5"
                        >
                          <option value="numerical">numerical</option>
                          <option value="categorical">categorical</option>
                          <option value="boolean">boolean</option>
                          <option value="datetime">datetime</option>
                          <option value="text">text</option>
                        </select>
                        <button
                          onClick={() => handleOverrideType(col.column_name)}
                          className="px-2 py-0.5 bg-brand-600 text-white rounded text-[11px] font-bold"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingCol(null)}
                          className="px-1.5 py-0.5 text-slate-400 text-[11px]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingCol(col.column_name);
                          setSelectedType(col.effective_type);
                        }}
                        className="p-1 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition"
                        title="Override Column Type"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
