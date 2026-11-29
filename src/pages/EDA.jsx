import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  CartesianGrid,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import {
  BarChart2,
  TrendingUp,
  AlertTriangle,
  Layers,
  Activity,
  Calendar,
  Loader2,
  Database,
  ArrowUpDown,
  Filter
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { edaApi } from '../services/api';

export default function EDA() {
  const { datasetId, updateStepStatus } = useDataset();

  const [activeTab, setActiveTab] = useState('statistics');
  const [statsData, setStatsData] = useState(null);
  const [corrData, setCorrData] = useState(null);
  const [corrMethod, setCorrMethod] = useState('pearson');
  const [missingData, setMissingData] = useState(null);
  const [outlierData, setOutlierData] = useState(null);
  const [distributionData, setDistributionData] = useState(null);
  const [selectedDistCol, setSelectedDistCol] = useState('');
  const [relationshipData, setRelationshipData] = useState(null);
  const [relXCol, setRelXCol] = useState('');
  const [relYCol, setRelYCol] = useState('');
  const [datetimeData, setDatetimeData] = useState(null);
  const [selectedDtCol, setSelectedDtCol] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (datasetId) {
      loadInitialData();
    }
  }, [datasetId]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [sRes, cRes, mRes, oRes] = await Promise.all([
        edaApi.statistics(datasetId),
        edaApi.correlation(datasetId, corrMethod),
        edaApi.missingValues(datasetId),
        edaApi.outliers(datasetId)
      ]);
      setStatsData(sRes.data);
      setCorrData(cRes.data);
      setMissingData(mRes.data);
      setOutlierData(oRes.data);

      const numCols = Object.keys(sRes.data.numerical || {});
      if (numCols.length > 0) {
        setSelectedDistCol(numCols[0]);
        loadDistribution(numCols[0]);
      }
      if (numCols.length >= 2) {
        setRelXCol(numCols[0]);
        setRelYCol(numCols[1]);
        loadRelationship(numCols[0], numCols[1]);
      }
      updateStepStatus('eda', 'completed');
    } catch (err) {
      console.error('Failed to load EDA data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCorrMethodChange = async (method) => {
    setCorrMethod(method);
    try {
      const res = await edaApi.correlation(datasetId, method);
      setCorrData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadDistribution = async (col) => {
    setSelectedDistCol(col);
    try {
      const res = await edaApi.distribution(datasetId, col, 20);
      setDistributionData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadRelationship = async (x, y) => {
    setRelXCol(x);
    setRelYCol(y);
    try {
      const res = await edaApi.relationship(datasetId, x, y);
      setRelationshipData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!datasetId) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Loaded</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to begin Exploratory Data Analysis.</p>
      </div>
    );
  }

  if (loading || !statsData) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        <span className="text-xs font-semibold text-slate-500">Calculating comprehensive descriptive statistics...</span>
      </div>
    );
  }

  const numCols = Object.keys(statsData.numerical || {});
  const catCols = Object.keys(statsData.categorical || {});

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Exploratory Data Analysis Engine
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Descriptive metrics, correlation matrices, outlier thresholds, distribution curves, and bivariate relationships.
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-2 overflow-x-auto scrollbar-none pb-0.5">
        {[
          { id: 'statistics', label: 'Descriptive Statistics', icon: Layers },
          { id: 'correlation', label: 'Correlation Heatmap', icon: TrendingUp },
          { id: 'missing', label: 'Missing & Duplicates', icon: AlertTriangle },
          { id: 'outliers', label: 'Outlier Detection', icon: Activity },
          { id: 'distribution', label: 'Distribution & Bins', icon: BarChart2 },
          { id: 'relationship', label: 'Bivariate Scatter', icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                isActive
                  ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DESCRIPTIVE STATISTICS */}
      {activeTab === 'statistics' && (
        <div className="space-y-6">
          {/* Numerical Features Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Numerical Features Statistics</h3>
              <span className="text-xs text-slate-400">{numCols.length} continuous variables</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="bg-slate-50/70 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-sans">
                    <th className="py-3 px-4">Feature</th>
                    <th className="py-3 px-4">Count</th>
                    <th className="py-3 px-4">Mean</th>
                    <th className="py-3 px-4">Std Dev</th>
                    <th className="py-3 px-4">Median</th>
                    <th className="py-3 px-4">Min</th>
                    <th className="py-3 px-4">Max</th>
                    <th className="py-3 px-4">IQR</th>
                    <th className="py-3 px-4">Skewness</th>
                    <th className="py-3 px-4">Kurtosis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {numCols.map((col) => {
                    const st = statsData.numerical[col];
                    return (
                      <tr key={col} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-4 font-bold font-sans text-slate-900 dark:text-white">{col}</td>
                        <td className="py-2.5 px-4 text-slate-500">{st.count}</td>
                        <td className="py-2.5 px-4 text-slate-800 dark:text-slate-200 font-bold">{st.mean}</td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{st.std}</td>
                        <td className="py-2.5 px-4 text-slate-800 dark:text-slate-200">{st.median}</td>
                        <td className="py-2.5 px-4 text-slate-500">{st.min}</td>
                        <td className="py-2.5 px-4 text-slate-500">{st.max}</td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{st.iqr}</td>
                        <td className="py-2.5 px-4">
                          <span className={Math.abs(st.skewness) > 1.5 ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-slate-500'}>
                            {st.skewness}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-500">{st.kurtosis}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Categorical Features Table */}
          {catCols.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Categorical Features Statistics</h3>
                <span className="text-xs text-slate-400">{catCols.length} discrete variables</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/70 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-sans">
                      <th className="py-3 px-4">Feature</th>
                      <th className="py-3 px-4">Count</th>
                      <th className="py-3 px-4">Unique</th>
                      <th className="py-3 px-4">Mode (Most Frequent)</th>
                      <th className="py-3 px-4">Mode Frequency</th>
                      <th className="py-3 px-4">Top Category Distribution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                    {catCols.map((col) => {
                      const st = statsData.categorical[col];
                      return (
                        <tr key={col} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-bold font-sans text-slate-900 dark:text-white">{col}</td>
                          <td className="py-3 px-4 text-slate-500">{st.count}</td>
                          <td className="py-3 px-4 text-slate-800 dark:text-slate-200">{st.unique_values}</td>
                          <td className="py-3 px-4 font-semibold text-brand-600 dark:text-brand-400">{st.mode}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{st.mode_frequency} ({st.mode_percentage}%)</td>
                          <td className="py-3 px-4 font-sans">
                            <div className="flex gap-1.5 flex-wrap">
                              {st.distribution?.slice(0, 3).map((d, i) => (
                                <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                                  {d.category}: {d.percentage}%
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CORRELATION HEATMAP */}
      {activeTab === 'correlation' && corrData && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Correlation Matrix</h3>
                <p className="text-xs text-slate-400">Values range from -1.0 (inverse) to +1.0 (direct correlation)</p>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                {['pearson', 'spearman', 'kendall'].map(m => (
                  <button
                    key={m}
                    onClick={() => handleCorrMethodChange(m)}
                    className={`px-2.5 py-1 rounded-lg capitalize transition ${
                      corrMethod === m
                        ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Matrix Grid Representation */}
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-center border-collapse text-xs font-mono">
                <thead>
                  <tr>
                    <th className="p-2 text-left font-sans text-slate-400"></th>
                    {corrData.columns?.map(c => (
                      <th key={c} className="p-2 font-bold text-slate-700 dark:text-slate-300 max-w-[80px] truncate" title={c}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {corrData.matrix?.map((row, i) => (
                    <tr key={row.feature}>
                      <td className="p-2 text-left font-bold font-sans text-slate-800 dark:text-slate-200 max-w-[100px] truncate" title={row.feature}>
                        {row.feature}
                      </td>
                      {row.values?.map((val, j) => {
                        const absVal = Math.abs(val);
                        const isDiag = i === j;
                        // Color styling based on correlation strength
                        let bgClass = "bg-slate-50 dark:bg-slate-850";
                        if (!isDiag) {
                          if (val > 0.6) bgClass = "bg-blue-500 text-white font-bold";
                          else if (val > 0.3) bgClass = "bg-blue-200 dark:bg-blue-900/60 text-blue-900 dark:text-blue-100";
                          else if (val < -0.6) bgClass = "bg-rose-500 text-white font-bold";
                          else if (val < -0.3) bgClass = "bg-rose-200 dark:bg-rose-900/60 text-rose-900 dark:text-rose-100";
                        } else {
                          bgClass = "bg-slate-200 dark:bg-slate-750 font-bold text-slate-600 dark:text-slate-300";
                        }
                        return (
                          <td key={j} className={`p-2 border border-slate-200 dark:border-slate-800 rounded transition-colors ${bgClass}`}>
                            {val.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Correlated Pairs */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Top Correlated Pairs</h3>
            <p className="text-xs text-slate-400">Ranked by absolute magnitude (|r|):</p>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {corrData.top_correlated_pairs?.map((p, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="min-w-0 pr-2">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">{p.feature1}</span>
                    <span className="text-slate-400 text-[11px] block truncate">vs {p.feature2}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded font-mono font-bold text-xs ${
                    p.correlation > 0 ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  }`}>
                    {p.correlation > 0 ? `+${p.correlation}` : p.correlation}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MISSING & DUPLICATES */}
      {activeTab === 'missing' && missingData && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Missing Values per Feature</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={missingData.columns?.filter(c => c.missing_count > 0)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="column" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="missing_count" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {missingData.columns?.filter(c => c.missing_count > 0).length === 0 && (
              <p className="text-center py-6 text-xs text-emerald-600 font-semibold">
                No missing values detected in the active dataset!
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Missingness Breakdown Table</h3>
            <div className="overflow-x-auto max-h-[300px]">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <th className="p-2">Column</th>
                    <th className="p-2">Missing</th>
                    <th className="p-2">Percentage</th>
                    <th className="p-2">Complete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {missingData.columns?.map(col => (
                    <tr key={col.column}>
                      <td className="p-2 font-bold font-sans text-slate-800 dark:text-slate-200">{col.column}</td>
                      <td className="p-2 text-rose-600 dark:text-rose-400 font-bold">{col.missing_count}</td>
                      <td className="p-2">{col.missing_percentage}%</td>
                      <td className="p-2 text-slate-400">{col.complete_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: OUTLIER DETECTION */}
      {activeTab === 'outliers' && outlierData && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.keys(outlierData).map(col => {
              const ot = outlierData[col];
              return (
                <div key={col} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{col}</h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      N = {ot.total_valid_rows}
                    </span>
                  </div>

                  {/* IQR Method */}
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span>IQR Method (1.5×IQR)</span>
                      <span className="text-rose-600 dark:text-rose-400 font-mono font-bold">
                        {ot.iqr_method.outlier_count} ({ot.iqr_method.outlier_percentage}%)
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Bounds: [{ot.iqr_method.lower_bound}, {ot.iqr_method.upper_bound}]
                    </div>
                  </div>

                  {/* Z-score Method */}
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span>Z-Score Method (|z| &gt; 3)</span>
                      <span className="text-amber-600 dark:text-amber-400 font-mono font-bold">
                        {ot.zscore_method.outlier_count} ({ot.zscore_method.outlier_percentage}%)
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Samples: {ot.zscore_method.sample_outliers?.slice(0, 3).join(', ') || 'None'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: DISTRIBUTION & BINS */}
      {activeTab === 'distribution' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Select Feature:</span>
            <select
              value={selectedDistCol}
              onChange={(e) => loadDistribution(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {numCols.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {distributionData && (
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Histogram Bins for {selectedDistCol}</h3>
                  <div className="text-xs font-mono text-slate-500">
                    Mean: <b>{distributionData.mean}</b> | Std: <b>{distributionData.std}</b> | Skew: <b>{distributionData.skewness}</b>
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distributionData.histogram}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Five Number Boxplot Summary */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Five-Number Summary</h3>
                <p className="text-xs text-slate-400">Boxplot percentiles and quartile boundaries:</p>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-850">
                    <span>Minimum</span>
                    <b>{distributionData.boxplot?.min}</b>
                  </div>
                  <div className="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-850">
                    <span>Q1 (25th Percentile)</span>
                    <b>{distributionData.boxplot?.q1}</b>
                  </div>
                  <div className="flex justify-between p-2 rounded-xl bg-brand-50 dark:bg-brand-950 font-bold text-brand-700 dark:text-brand-300">
                    <span>Median (Q2)</span>
                    <b>{distributionData.boxplot?.median}</b>
                  </div>
                  <div className="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-850">
                    <span>Q3 (75th Percentile)</span>
                    <b>{distributionData.boxplot?.q3}</b>
                  </div>
                  <div className="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-850">
                    <span>Maximum</span>
                    <b>{distributionData.boxplot?.max}</b>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: BIVARIATE SCATTER & TRENDLINE */}
      {activeTab === 'relationship' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">X-Axis:</span>
            <select
              value={relXCol}
              onChange={(e) => loadRelationship(e.target.value, relYCol)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              {numCols.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Y-Axis:</span>
            <select
              value={relYCol}
              onChange={(e) => loadRelationship(relXCol, e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              {numCols.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {relationshipData && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {relationshipData.x_column} vs {relationshipData.y_column}
                  </h3>
                  {relationshipData.trend_line && (
                    <p className="text-xs text-brand-600 dark:text-brand-400 font-mono mt-0.5">
                      OLS Trend: y = {relationshipData.trend_line.slope}x + {relationshipData.trend_line.intercept} | R² = {relationshipData.trend_line.r_squared} (p = {relationshipData.trend_line.p_value})
                    </p>
                  )}
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {relationshipData.points_count} points displayed
                </span>
              </div>

              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" dataKey="x" name={relationshipData.x_column} tick={{ fontSize: 11 }} />
                    <YAxis type="number" dataKey="y" name={relationshipData.y_column} tick={{ fontSize: 11 }} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter data={relationshipData.points} fill="#4F46E5" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
