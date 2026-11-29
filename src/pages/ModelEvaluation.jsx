import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  Cell
} from 'recharts';
import {
  Award,
  BarChart2,
  TrendingUp,
  Bot,
  Sparkles,
  Layers,
  Database,
  Loader2,
  Clock,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  Star
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { mlApi, aiApi } from '../services/api';

export default function ModelEvaluation() {
  const { datasetId, updateStepStatus } = useDataset();

  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [aiInterpretation, setAiInterpretation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (datasetId) {
      fetchEvaluation();
    }
  }, [datasetId]);

  const fetchEvaluation = async () => {
    setLoading(true);
    try {
      const [modelsRes, compRes] = await Promise.all([
        mlApi.models(datasetId),
        mlApi.compare(datasetId)
      ]);
      setModels(modelsRes.data.models || []);
      setComparison(compRes.data);
      if (modelsRes.data.models?.length > 0) {
        setSelectedModel(modelsRes.data.models[0]);
      }
      updateStepStatus('evaluation', 'completed');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAIInterpretModel = async () => {
    if (!selectedModel) return;
    setAiLoading(true);
    try {
      const res = await aiApi.interpretModel(datasetId, { model_record: selectedModel });
      setAiInterpretation(res.data.interpretation);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  if (!datasetId) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Selected</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to evaluate trained models.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        <span className="text-xs font-semibold text-slate-500">Loading evaluation matrices & residual charts...</span>
      </div>
    );
  }

  if (models.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center max-w-md mx-auto border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950 text-brand-600 mx-auto flex items-center justify-center">
          <Award className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No Models Trained Yet</h3>
        <p className="text-xs text-slate-400">
          Go to the <b>Model Training</b> module to fit one or more algorithms and inspect predictive performance metrics.
        </p>
      </div>
    );
  }

  const metrics = selectedModel?.metrics || {};
  const viz = selectedModel?.visualizations || {};
  const isClassification = selectedModel?.task_type === 'Classification';
  const isRegression = selectedModel?.task_type === 'Regression';
  const isClustering = selectedModel?.task_type === 'Clustering';

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Model Evaluation & Diagnostics Dashboard</span>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              {models.length} Models Benchmarked
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Test metric scores, residual distributions, confusion matrices, ROC curves, feature importances, and Gemini model interpretation.
          </p>
        </div>

        <button
          onClick={handleAIInterpretModel}
          disabled={aiLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition self-start sm:self-auto"
        >
          {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
          <span>AI Performance Critique</span>
        </button>
      </div>

      {/* Model Comparison Table matching Section 18D */}
      {comparison?.comparison_table?.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Side-by-Side Model Benchmark</span>
            </h3>
            <span className="text-xs text-slate-400">Ranked by held-out validation metric</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-sans font-semibold">
                  <th className="p-3">Model</th>
                  <th className="p-3">Task Type</th>
                  <th className="p-3">Validation Score</th>
                  <th className="p-3">Primary Test Metric</th>
                  <th className="p-3">Training Time</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {comparison.comparison_table.map((m, i) => {
                  const isBest = i === 0;
                  const isCurrent = selectedModel?.model_id === m.model_id;
                  return (
                    <tr key={m.model_id} className={`hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition ${isCurrent ? 'bg-brand-50/30 dark:bg-brand-950/20' : ''}`}>
                      <td className="p-3 font-bold font-sans text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{m.model_name}</span>
                        {isBest && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            BEST
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-slate-500 font-sans">{m.task_type}</td>
                      <td className="p-3 font-bold text-brand-600 dark:text-brand-400">{m.validation_score}</td>
                      <td className="p-3 font-bold text-slate-800 dark:text-slate-200">
                        {m.primary_metric}: {m.primary_score}
                      </td>
                      <td className="p-3 text-slate-500">{m.training_time}s</td>
                      <td className="p-3">
                        <button
                          onClick={() => {
                            const mod = models.find(x => x.model_id === m.model_id);
                            if (mod) setSelectedModel(mod);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                            isCurrent
                              ? 'bg-brand-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {isCurrent ? 'Active View' : 'Inspect'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Performance Interpretation Banner */}
      {aiInterpretation && (
        <div className="bg-gradient-to-tr from-brand-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-brand-950/40 dark:to-purple-950/30 rounded-3xl p-6 border border-brand-200 dark:border-brand-900 shadow-sm space-y-4 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                AI Performance Critique: {selectedModel?.model_name}
              </h3>
              <p className="text-[11px] text-brand-700 dark:text-brand-300 font-semibold">
                Generalization Analysis & Diagnostic Recommendations
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
            {aiInterpretation.performance_overview}
          </p>

          <div className="grid sm:grid-cols-3 gap-3 pt-2 text-xs font-sans">
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-brand-100 dark:border-brand-900">
              <span className="font-bold text-slate-800 dark:text-slate-100 block mb-1">Overfitting Risk:</span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">{aiInterpretation.overfitting_risk}</span>
            </div>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-brand-100 dark:border-brand-900">
              <span className="font-bold text-slate-800 dark:text-slate-100 block mb-1">Primary Decision Drivers:</span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">{aiInterpretation.key_drivers}</span>
            </div>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-brand-100 dark:border-brand-900">
              <span className="font-bold text-slate-800 dark:text-slate-100 block mb-1">Improvement Steps:</span>
              <ul className="text-[11px] text-slate-600 dark:text-slate-400 list-disc list-inside space-y-0.5">
                {aiInterpretation.recommendations?.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Selected Model Detailed Diagnostics */}
      {selectedModel && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {isClassification && (
              <>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Accuracy</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {metrics.accuracy ? `${(metrics.accuracy * 100).toFixed(1)}%` : 'N/A'}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Precision</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.precision ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Recall</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.recall ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">F1-Score</span>
                  <p className="text-xl font-extrabold text-brand-600 dark:text-brand-400 mt-0.5 font-mono">{metrics.f1_score ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">ROC-AUC</span>
                  <p className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-0.5 font-mono">{metrics.roc_auc ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Train Accuracy</span>
                  <p className="text-xl font-extrabold text-slate-600 dark:text-slate-400 mt-0.5 font-mono">
                    {metrics.train_accuracy ? `${(metrics.train_accuracy * 100).toFixed(1)}%` : 'N/A'}
                  </p>
                </div>
              </>
            )}

            {isRegression && (
              <>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">R² Score</span>
                  <p className="text-xl font-extrabold text-brand-600 dark:text-brand-400 mt-0.5 font-mono">{metrics.r2_score ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Adjusted R²</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.adjusted_r2 ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">RMSE</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.rmse ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">MAE</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.mae ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">MAPE</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.mape ? `${metrics.mape}%` : 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Train R²</span>
                  <p className="text-xl font-extrabold text-slate-600 dark:text-slate-400 mt-0.5 font-mono">{metrics.train_r2 ?? 'N/A'}</p>
                </div>
              </>
            )}

            {isClustering && (
              <>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Silhouette Score</span>
                  <p className="text-xl font-extrabold text-brand-600 dark:text-brand-400 mt-0.5 font-mono">{metrics.silhouette_score ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Davies-Bouldin</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.davies_bouldin_index ?? 'N/A'}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-400">Cluster Count</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{metrics.cluster_count ?? 'N/A'}</p>
                </div>
              </>
            )}
          </div>

          {/* Visual Diagnostics Grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Feature Importance Bar Chart */}
            {viz.feature_importances?.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Predictive Feature Importance</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={viz.feature_importances.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                      <XAxis type="number" tick={{ fontSize: 10 }} />
                      <YAxis type="category" dataKey="feature" tick={{ fontSize: 11 }} width={90} />
                      <Tooltip />
                      <Bar dataKey="importance" fill="#4F46E5" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Classification: Confusion Matrix */}
            {isClassification && viz.confusion_matrix && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Confusion Matrix (Held-out Test)</h3>
                <div className="flex flex-col items-center justify-center py-4">
                  <div className="text-xs text-slate-400 mb-2">Predicted Class →</div>
                  <table className="text-center font-mono text-xs border-collapse">
                    <thead>
                      <tr>
                        <th className="p-2 text-slate-400">Actual ↓</th>
                        {viz.confusion_matrix.labels?.map((lbl) => (
                          <th key={lbl} className="p-2 font-bold text-slate-700 dark:text-slate-300">{lbl}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {viz.confusion_matrix.matrix?.map((row, rIdx) => (
                        <tr key={rIdx}>
                          <td className="p-2 font-bold text-slate-700 dark:text-slate-300">
                            {viz.confusion_matrix.labels?.[rIdx]}
                          </td>
                          {row.map((val, cIdx) => {
                            const isCorrect = rIdx === cIdx;
                            return (
                              <td
                                key={cIdx}
                                className={`p-4 border border-slate-200 dark:border-slate-800 font-extrabold text-sm ${
                                  isCorrect
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Regression: Actual vs Predicted Scatter */}
            {isRegression && viz.actual_vs_predicted && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Actual vs Predicted Plot</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" dataKey="actual" name="Actual Target" tick={{ fontSize: 10 }} />
                      <YAxis type="number" dataKey="predicted" name="Predicted" tick={{ fontSize: 10 }} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter data={viz.actual_vs_predicted} fill="#6366F1" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
