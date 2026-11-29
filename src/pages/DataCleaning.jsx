import React, { useState, useEffect } from 'react';
import {
  Brush,
  AlertTriangle,
  RotateCcw,
  History,
  CheckCircle2,
  Eye,
  Trash2,
  Sparkles,
  ArrowRight,
  Database,
  Loader2,
  ArrowDownUp,
  Sliders,
  Type
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { cleaningApi, datasetApi } from '../services/api';

export default function DataCleaning() {
  const { datasetId, previewData, setPreviewData, updateStepStatus } = useDataset();

  const [activeAction, setActiveAction] = useState('missing');
  const [columns, setColumns] = useState([]);
  const [selectedCol, setSelectedCol] = useState('');
  const [method, setMethod] = useState('median');
  const [customValue, setCustomValue] = useState('');
  const [outlierDetection, setOutlierDetection] = useState('iqr');
  const [outlierStrategy, setOutlierStrategy] = useState('cap');
  const [targetType, setTargetType] = useState('numeric');
  const [textOp, setTextOp] = useState('strip');
  
  const [previewResult, setPreviewResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    if (previewData?.columns) {
      setColumns(previewData.columns);
      if (previewData.columns.length > 0 && !selectedCol) {
        setSelectedCol(previewData.columns[0].name);
      }
    }
  }, [previewData]);

  useEffect(() => {
    if (datasetId) {
      fetchHistory();
    }
  }, [datasetId]);

  const fetchHistory = async () => {
    try {
      const res = await cleaningApi.history(datasetId);
      setHistory(res.data.history || []);
    } catch (err) {
      console.error(err);
    }
  };

  const buildPayload = () => {
    if (activeAction === 'missing') {
      return {
        action: 'handle_missing',
        params: { column: selectedCol, method, value: customValue }
      };
    } else if (activeAction === 'duplicates') {
      return {
        action: 'handle_duplicates',
        params: { keep: method === 'last' ? 'last' : 'first' }
      };
    } else if (activeAction === 'outliers') {
      return {
        action: 'handle_outliers',
        params: { column: selectedCol, detection: outlierDetection, strategy: outlierStrategy }
      };
    } else if (activeAction === 'convert_type') {
      return {
        action: 'convert_type',
        params: { column: selectedCol, target_type: targetType }
      };
    } else if (activeAction === 'text') {
      return {
        action: 'clean_text',
        params: { column: selectedCol, operation: textOp }
      };
    }
  };

  const handlePreview = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const payload = buildPayload();
      const res = await cleaningApi.preview(datasetId, payload);
      setPreviewResult(res.data);
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.detail || err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const payload = buildPayload();
      const res = await cleaningApi.apply(datasetId, payload);
      setStatusMessage({ type: 'success', text: `Applied successfully! Created version ${res.data.new_version}` });
      setPreviewResult(null);
      await fetchHistory();
      // Refresh global preview data
      const prev = await datasetApi.preview(datasetId, { page: 1, page_size: 50 });
      setPreviewData(prev.data);
      updateStepStatus('cleaning', 'completed');
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.detail || err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUndo = async () => {
    setLoading(true);
    try {
      const res = await cleaningApi.undo(datasetId);
      if (res.data.status === 'success') {
        setStatusMessage({ type: 'success', text: `Reverted to version ${res.data.current_version}` });
        await fetchHistory();
        const prev = await datasetApi.preview(datasetId, { page: 1, page_size: 50 });
        setPreviewData(prev.data);
      } else {
        setStatusMessage({ type: 'error', text: res.data.message });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.detail || err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Reset dataset back to original upload (v0)? All cleaning steps will be cleared.")) return;
    setLoading(true);
    try {
      const res = await cleaningApi.reset(datasetId);
      setStatusMessage({ type: 'success', text: "Reset dataset to original upload (v0)." });
      setHistory([]);
      const prev = await datasetApi.preview(datasetId, { page: 1, page_size: 50 });
      setPreviewData(prev.data);
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.detail || err.message });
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
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to begin data cleaning.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Data Cleaning & Remediation Workspace</span>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Version Lineage Active
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Resolve missing values, purge duplicates, cap outliers, convert data types, and normalize text with reversible versioning.
          </p>
        </div>

        {/* Global Lineage Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={loading || history.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo Last Operation</span>
          </button>
          <button
            onClick={handleReset}
            disabled={loading || history.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 disabled:opacity-40 text-rose-700 dark:text-rose-300 text-xs font-semibold transition border border-rose-200 dark:border-rose-900"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset to Original (v0)</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-2xl text-xs flex items-center gap-2.5 ${
          statusMessage.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Configuration Form */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Configure Cleaning Operation</h3>
            <p className="text-xs text-slate-400">Select target feature and remediation algorithm:</p>
          </div>

          {/* Operation Selector Pills */}
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            {[
              { id: 'missing', label: 'Missing Values' },
              { id: 'duplicates', label: 'Duplicates' },
              { id: 'outliers', label: 'Outlier Capping' },
              { id: 'convert_type', label: 'Type Cast' },
              { id: 'text', label: 'Text Hygiene' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveAction(tab.id);
                  setPreviewResult(null);
                }}
                className={`py-2 px-3 rounded-xl border text-center transition ${
                  activeAction === tab.id
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Parameters Form */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            {activeAction !== 'duplicates' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Feature Column:
                </label>
                <select
                  value={selectedCol}
                  onChange={(e) => setSelectedCol(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
                >
                  {columns.map(c => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.dtype})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Missing Value Handling Controls */}
            {activeAction === 'missing' && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Imputation Strategy:
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <option value="median">Median Imputation (Numeric, robust to skew)</option>
                  <option value="mean">Mean Imputation (Numeric, normal distributions)</option>
                  <option value="mode">Mode Imputation (Categorical, most frequent)</option>
                  <option value="constant">Custom Constant Value</option>
                  <option value="ffill">Forward Fill (Time-series / sequential)</option>
                  <option value="bfill">Backward Fill</option>
                  <option value="drop_rows">Drop Incomplete Rows</option>
                  <option value="drop_column">Drop Entire Column</option>
                </select>

                {method === 'constant' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Constant Fill Value:</label>
                    <input
                      type="text"
                      value={customValue}
                      onChange={(e) => setCustomValue(e.target.value)}
                      placeholder="e.g. 0, 'Unknown', 'Missing'"
                      className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Duplicate Controls */}
            {activeAction === 'duplicates' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Deduplication Rule:</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <option value="first">Keep First Occurrence (Drop subsequent)</option>
                  <option value="last">Keep Last Occurrence</option>
                </select>
              </div>
            )}

            {/* Outlier Controls */}
            {activeAction === 'outliers' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Detection Method:</label>
                  <select
                    value={outlierDetection}
                    onChange={(e) => setOutlierDetection(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    <option value="iqr">Interquartile Range (IQR 1.5× Rule)</option>
                    <option value="zscore">Standard Z-Score (|z| &gt; 3.0)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Handling Strategy:</label>
                  <select
                    value={outlierStrategy}
                    onChange={(e) => setOutlierStrategy(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    <option value="cap">Cap to Thresholds (Winsorization - preserves records)</option>
                    <option value="drop">Drop Outlier Rows</option>
                  </select>
                </div>
              </div>
            )}

            {/* Convert Type Controls */}
            {activeAction === 'convert_type' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Data Type:</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <option value="numeric">Numeric (Float / Integer, coerce errors)</option>
                  <option value="categorical">Categorical</option>
                  <option value="datetime">Datetime (Date / Timestamp)</option>
                  <option value="boolean">Boolean (True / False)</option>
                </select>
              </div>
            )}

            {/* Text Hygiene Controls */}
            {activeAction === 'text' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Hygiene Operation:</label>
                <select
                  value={textOp}
                  onChange={(e) => setTextOp(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <option value="strip">Strip Leading & Trailing Whitespace</option>
                  <option value="lowercase">Convert to Lowercase</option>
                  <option value="uppercase">Convert to Uppercase</option>
                  <option value="remove_duplicate_spaces">Collapse Multi-Spaces</option>
                  <option value="normalize_null_strings">Normalize Null Strings ('NA', 'none', '-' to NaN)</option>
                </select>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex gap-2">
              <button
                onClick={handlePreview}
                disabled={loading}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Changes</span>
              </button>
              <button
                onClick={handleApply}
                disabled={loading}
                className="flex-1 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-1.5"
              >
                <Brush className="w-3.5 h-3.5" />
                <span>Apply Changes</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Before & After Diff Preview & Audit History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Before & After Diff Box */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Transformation Impact Preview</h3>
                <p className="text-xs text-slate-400">
                  {previewResult ? previewResult.description : 'Click "Preview Changes" to inspect transformed sample values before committing.'}
                </p>
              </div>
              {previewResult && (
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    {previewResult.affected_rows} rows affected
                  </span>
                </div>
              )}
            </div>

            {previewResult ? (
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                {/* Original Values */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Before Transformation</span>
                  <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 max-h-56 overflow-y-auto">
                    <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {JSON.stringify(previewResult.before_sample, null, 2)}
                    </pre>
                  </div>
                </div>

                {/* Transformed Values */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">After Transformation</span>
                  <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-900 max-h-56 overflow-y-auto">
                    <pre className="text-xs font-mono text-emerald-900 dark:text-emerald-300 whitespace-pre-wrap">
                      {JSON.stringify(previewResult.after_sample, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs">
                Select an operation and click <b>Preview Changes</b> to compare before-and-after values side-by-side.
              </div>
            )}
          </div>

          {/* Operation Lineage Audit Trail */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-brand-500" />
                <span>Dataset Lineage & Audit History</span>
              </h3>
              <span className="text-xs text-slate-400">{history.length} operations committed</span>
            </div>

            {history.length > 0 ? (
              <div className="space-y-2.5">
                {history.map((h, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                        {h.version_id}
                      </span>
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-100">{h.description}</span>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {h.affected_rows} rows modified | {h.timestamp ? new Date(h.timestamp).toLocaleTimeString() : ''}
                        </div>
                      </div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                No cleaning transformations applied yet. Dataset is currently at original version (v0).
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
