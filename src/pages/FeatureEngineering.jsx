import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Calculator,
  GitBranch,
  Calendar,
  Layers,
  ArrowRight,
  Eye,
  CheckCircle2,
  AlertCircle,
  Database,
  Loader2,
  Trash2
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { featureApi, datasetApi } from '../services/api';

export default function FeatureEngineering() {
  const { datasetId, previewData, setPreviewData, updateStepStatus } = useDataset();

  const [activeTab, setActiveTab] = useState('math');
  const [columns, setColumns] = useState([]);
  
  // Math transform state
  const [mathCol, setMathCol] = useState('');
  const [mathFunc, setMathFunc] = useState('log');
  const [newColName, setNewColName] = useState('');
  
  // Interaction state
  const [col1, setCol1] = useState('');
  const [col2, setCol2] = useState('');
  const [operator, setOperator] = useState('multiply');
  
  // Datetime state
  const [dtCol, setDtCol] = useState('');
  
  // Binning state
  const [binCol, setBinCol] = useState('');
  const [numBins, setNumBins] = useState(4);
  const [binStrategy, setBinStrategy] = useState('quantile');
  
  const [previewResult, setPreviewResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    if (previewData?.columns) {
      setColumns(previewData.columns);
      const numCols = previewData.columns.filter(c => c.is_numeric).map(c => c.name);
      if (numCols.length > 0 && !mathCol) {
        setMathCol(numCols[0]);
        setBinCol(numCols[0]);
      }
      if (numCols.length >= 2 && !col1) {
        setCol1(numCols[0]);
        setCol2(numCols[1]);
      }
      const dt = previewData.columns.find(c => c.is_datetime || c.name.toLowerCase().includes('date') || c.name.toLowerCase().includes('year'));
      if (dt) setDtCol(dt.name);
    }
  }, [previewData]);

  const buildPayload = () => {
    if (activeTab === 'math') {
      return {
        operation: 'math_transform',
        params: { column: mathCol, function: mathFunc, new_column_name: newColName || undefined }
      };
    } else if (activeTab === 'interaction') {
      return {
        operation: 'interaction',
        params: { col1, col2, operator, new_column_name: newColName || undefined }
      };
    } else if (activeTab === 'datetime') {
      return {
        operation: 'datetime_extract',
        params: { column: dtCol, parts: ['year', 'month', 'day', 'dayofweek', 'quarter', 'is_weekend'] }
      };
    } else if (activeTab === 'binning') {
      return {
        operation: 'binning',
        params: { column: binCol, bins: parseInt(numBins), strategy: binStrategy, new_column_name: newColName || undefined }
      };
    }
  };

  const handlePreview = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const payload = buildPayload();
      const res = await featureApi.preview(datasetId, payload);
      setPreviewResult(res.data);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.detail || err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const payload = buildPayload();
      const res = await featureApi.create(datasetId, payload);
      setStatusMsg({ type: 'success', text: `Engineered feature created in version ${res.data.new_version}: ${res.data.description}` });
      setPreviewResult(null);
      setNewColName('');
      // Refresh global preview
      const prev = await datasetApi.preview(datasetId, { page: 1, page_size: 50 });
      setPreviewData(prev.data);
      updateStepStatus('feature_engineering', 'completed');
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.detail || err.message });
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
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to synthesize new features.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <span>Feature Engineering Workspace</span>
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
            Signal Amplification
          </span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Derive non-linear math transformations, interaction cross-products, datetime component extractions, and categorical binning.
        </p>
      </div>

      {statusMsg && (
        <div className={`p-4 rounded-2xl text-xs flex items-center gap-2.5 ${
          statusMsg.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Configuration Card */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Feature Transformation Type</h3>
            <p className="text-xs text-slate-400">Select operation category:</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            {[
              { id: 'math', label: 'Math Transforms' },
              { id: 'interaction', label: 'Cross Interactions' },
              { id: 'datetime', label: 'Date Decomp' },
              { id: 'binning', label: 'Quantile Bins' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setPreviewResult(null);
                }}
                className={`py-2 px-3 rounded-xl border text-center transition ${
                  activeTab === tab.id
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            {activeTab === 'math' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Source Feature:</label>
                  <select
                    value={mathCol}
                    onChange={(e) => setMathCol(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    {columns.filter(c => c.is_numeric).map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Mathematical Function:</label>
                  <select
                    value={mathFunc}
                    onChange={(e) => setMathFunc(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    <option value="log">Natural Logarithm (log(x))</option>
                    <option value="log1p">Log(1 + x) (Safe for zeros)</option>
                    <option value="sqrt">Square Root (sqrt(x))</option>
                    <option value="square">Square (x²)</option>
                    <option value="abs">Absolute Value (|x|)</option>
                    <option value="reciprocal">Reciprocal (1 / x)</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'interaction' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">First Feature (A):</label>
                  <select
                    value={col1}
                    onChange={(e) => setCol1(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    {columns.map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Operator:</label>
                  <select
                    value={operator}
                    onChange={(e) => setOperator(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    <option value="multiply">Multiply (A × B - Interaction term)</option>
                    <option value="divide">Divide (A / B - Ratio)</option>
                    <option value="add">Add (A + B)</option>
                    <option value="subtract">Subtract (A - B)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Second Feature (B):</label>
                  <select
                    value={col2}
                    onChange={(e) => setCol2(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    {columns.map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'datetime' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Datetime Feature:</label>
                <select
                  value={dtCol}
                  onChange={(e) => setDtCol(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                >
                  {columns.map(c => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Extracts <b>year, month, day, dayofweek, quarter, and is_weekend</b> flags automatically.
                </p>
              </div>
            )}

            {activeTab === 'binning' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Numerical Column:</label>
                  <select
                    value={binCol}
                    onChange={(e) => setBinCol(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    {columns.filter(c => c.is_numeric).map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Number of Bins:</label>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={numBins}
                      onChange={(e) => setNumBins(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Strategy:</label>
                    <select
                      value={binStrategy}
                      onChange={(e) => setBinStrategy(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                    >
                      <option value="quantile">Quantiles (Equal count)</option>
                      <option value="uniform">Uniform (Equal width)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Custom Output Column Name (Optional):
              </label>
              <input
                type="text"
                value={newColName}
                onChange={(e) => setNewColName(e.target.value)}
                placeholder="e.g. tenure_log, charges_per_month"
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={handlePreview}
                disabled={loading}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
              <button
                onClick={handleApply}
                disabled={loading}
                className="flex-1 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create Feature</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Feature Sample Preview */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Synthesized Feature Inspection</h3>
              <p className="text-xs text-slate-400">
                {previewResult ? previewResult.description : 'Preview generated columns before committing them to dataset lineage.'}
              </p>
            </div>
            {previewResult && (
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                New Column: {previewResult.new_column}
              </span>
            )}
          </div>

          {previewResult?.sample_preview ? (
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                    {Object.keys(previewResult.sample_preview[0] || {}).map(k => (
                      <th key={k} className={`p-3 ${k === previewResult.new_column ? 'text-brand-600 dark:text-brand-400 font-extrabold bg-brand-50/50 dark:bg-brand-950/30' : 'text-slate-600 dark:text-slate-300'}`}>
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {previewResult.sample_preview.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {Object.keys(row).map(k => (
                        <td key={k} className={`p-3 whitespace-nowrap ${k === previewResult.new_column ? 'font-bold text-brand-700 dark:text-brand-300 bg-brand-50/30 dark:bg-brand-950/10' : 'text-slate-700 dark:text-slate-300'}`}>
                          {row[k] !== null ? String(row[k]) : 'null'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-20 text-center text-slate-400 text-xs">
              Configure parameters on the left and click <b>Preview</b> to view the first 10 generated rows before applying.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
