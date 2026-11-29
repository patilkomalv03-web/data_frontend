import React, { useState, useEffect } from 'react';
import {
  Sliders,
  ShieldCheck,
  Split,
  Binary,
  Layers,
  ArrowRight,
  Database,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { preprocessingApi } from '../services/api';

export default function Preprocessing() {
  const { datasetId, previewData, updateStepStatus } = useDataset();

  const [columns, setColumns] = useState([]);
  const [targetVar, setTargetVar] = useState('');
  const [scaleMethod, setScaleMethod] = useState('standard');
  const [encMethod, setEncMethod] = useState('onehot');
  const [fsMethod, setFsMethod] = useState('none');
  const [testSize, setTestSize] = useState(0.2);
  const [randomState, setRandomState] = useState(42);
  const [shuffle, setShuffle] = useState(true);
  const [stratify, setStratify] = useState(true);
  const [timeSeries, setTimeSeries] = useState(false);
  const [timeCol, setTimeCol] = useState('');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    if (previewData?.columns) {
      setColumns(previewData.columns);
      // Try to intelligently suggest target column (e.g. churn, price, label, target, class)
      const targetCandidate = previewData.columns.find(c =>
        ['churn', 'churned', 'price', 'target', 'label', 'class', 'status', 'outcome'].includes(c.name.toLowerCase())
      );
      if (targetCandidate && !targetVar) {
        setTargetVar(targetCandidate.name);
      }
    }
  }, [previewData]);

  const handleConfigure = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const payload = {
        target_variable: targetVar || null,
        scaling: { method: scaleMethod },
        encoding: { method: encMethod },
        feature_selection: { method: fsMethod, k: 10 },
        split: {
          test_size: parseFloat(testSize),
          random_state: parseInt(randomState),
          shuffle: shuffle,
          stratify: stratify && !timeSeries,
          time_series: timeSeries,
          time_column: timeCol || null
        }
      };

      const res = await preprocessingApi.configure(datasetId, payload);
      setResult(res.data);
      updateStepStatus('preprocessing', 'completed');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message);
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
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to configure machine learning preprocessing.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <span>Machine Learning Data Preprocessing</span>
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Leakage-Safe Pipelines
          </span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Numerical scaling, categorical encoding, feature selection, and train-test splits fitted strictly on training folds.
        </p>
      </div>

      {/* Leakage Protection Callout Banner */}
      <div className="p-4 rounded-3xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex items-center gap-3 text-xs text-blue-900 dark:text-blue-200">
        <ShieldCheck className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0" />
        <div>
          <b>Strict Data Leakage Protection Active:</b> Transformers (Scalers, Encoders, Feature Selectors) are fit exclusively on training data and subsequently applied to test folds, preventing information leakage.
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Configuration Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left Column: Target Variable & Train/Test Split */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Split className="w-4 h-4 text-brand-500" />
            <span>Target & Validation Strategy</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Target Variable (Y):
              </label>
              <select
                value={targetVar}
                onChange={(e) => setTargetVar(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
              >
                <option value="">None (Unsupervised / Clustering)</option>
                {columns.map(c => (
                  <option key={c.name} value={c.name}>{c.name} ({c.dtype})</option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">Leave empty if you intend to perform Unsupervised Clustering.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Test Split Ratio:
                </label>
                <select
                  value={testSize}
                  onChange={(e) => setTestSize(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                >
                  <option value={0.1}>10% Test / 90% Train</option>
                  <option value={0.2}>20% Test / 80% Train (Standard)</option>
                  <option value={0.25}>25% Test / 75% Train</option>
                  <option value={0.3}>30% Test / 70% Train</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Random State (Seed):
                </label>
                <input
                  type="number"
                  value={randomState}
                  onChange={(e) => setRandomState(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={stratify}
                  onChange={(e) => setStratify(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span>Stratified Splitting (Preserves class proportions in classification)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={timeSeries}
                  onChange={(e) => setTimeSeries(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span>Chronological Time-Series Split (No random shuffle)</span>
              </label>

              {timeSeries && (
                <div className="pt-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Time Column:</label>
                  <select
                    value={timeCol}
                    onChange={(e) => setTimeCol(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    <option value="">Select timestamp feature...</option>
                    {columns.map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Scaling, Encoding & Feature Selection */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brand-500" />
            <span>Transformers & Encoders</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Numerical Feature Scaling:
              </label>
              <select
                value={scaleMethod}
                onChange={(e) => setScaleMethod(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <option value="standard">StandardScaler (Zero mean, unit variance - Standard)</option>
                <option value="minmax">MinMaxScaler (Rescale to [0, 1])</option>
                <option value="robust">RobustScaler (Median & IQR - Robust to extreme outliers)</option>
                <option value="normalizer">Normalizer (Unit vector L2 norm)</option>
                <option value="none">No Scaling (Tree ensembles)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Categorical Feature Encoding:
              </label>
              <select
                value={encMethod}
                onChange={(e) => setEncMethod(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <option value="onehot">One-Hot Encoding (Dummies with unknown handling)</option>
                <option value="ordinal">Ordinal Encoding (Ordered numeric integers)</option>
                <option value="frequency">Frequency Encoding (Target class frequency proportion)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Feature Selection Filter:
              </label>
              <select
                value={fsMethod}
                onChange={(e) => setFsMethod(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <option value="none">None (Retain all features)</option>
                <option value="variance">Variance Threshold (Drop near-zero variance)</option>
                <option value="kbest">SelectKBest (ANOVA F-statistic / Mutual Info)</option>
              </select>
            </div>

            <button
              onClick={handleConfigure}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-2 mt-4"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>Execute Preprocessing Pipeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preprocessing Execution Results */}
      {result && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-emerald-200 dark:border-emerald-900 shadow-md space-y-5 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pipeline Executed & Matrices Cached</h3>
                <p className="text-xs text-slate-400">
                  Training Split: <b>{result.train_shape?.[0]} samples</b> × <b>{result.train_shape?.[1]} features</b> | Test Split: <b>{result.test_shape?.[0]} samples</b>
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Ready for Model Training
            </span>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Transformed Features ({result.selected_features?.length}):</h4>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {result.selected_features?.map((f, i) => (
                <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
