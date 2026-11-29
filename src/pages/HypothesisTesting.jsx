import React, { useState, useEffect } from 'react';
import {
  GitPullRequest,
  CheckCircle2,
  XCircle,
  Play,
  Sparkles,
  Bot,
  HelpCircle,
  Sliders,
  AlertTriangle,
  Database,
  Loader2,
  Scale,
  TrendingUp,
  BarChart2,
  Layers
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { hypothesisApi, aiApi } from '../services/api';

export default function HypothesisTesting() {
  const { datasetId, previewData, updateStepStatus } = useDataset();

  const [hypotheses, setHypotheses] = useState([]);
  const [activeHypothesis, setActiveHypothesis] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [aiInterpretation, setAiInterpretation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testingLoading, setTestingLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Custom hypothesis builder state
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customIndep, setCustomIndep] = useState('');
  const [customDep, setCustomDep] = useState('');
  const [customTest, setCustomTest] = useState("Welch's t-test");
  const [customAlpha, setCustomAlpha] = useState(0.05);

  // Multiple testing correction
  const [historyResults, setHistoryResults] = useState([]);
  const [correctionMethod, setCorrectionMethod] = useState('benjamini_hochberg');

  useEffect(() => {
    if (datasetId) {
      loadHypotheses();
    }
  }, [datasetId]);

  const loadHypotheses = async () => {
    setLoading(true);
    try {
      const res = await hypothesisApi.generate(datasetId);
      setHypotheses(res.data.hypotheses || []);
      if (res.data.hypotheses?.length > 0) {
        setActiveHypothesis(res.data.hypotheses[0]);
      }
      updateStepStatus('hypothesis', 'in_progress');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunTest = async (hyp) => {
    const targetHyp = hyp || activeHypothesis;
    if (!targetHyp) return;

    setTestingLoading(true);
    setTestResult(null);
    setAiInterpretation(null);
    try {
      const payload = {
        test_name: targetHyp.suggested_test,
        independent_variable: targetHyp.independent_variable,
        dependent_variable: targetHyp.dependent_variable,
        alpha: targetHyp.alpha || 0.05,
        tail: targetHyp.tail || 'two-tailed'
      };

      const res = await hypothesisApi.run(datasetId, payload);
      setTestResult(res.data);
      setHistoryResults(prev => [...prev, res.data]);
      updateStepStatus('hypothesis', 'completed');
    } catch (err) {
      console.error('Test execution failed:', err);
    } finally {
      setTestingLoading(false);
    }
  };

  const handleAIInterpret = async () => {
    if (!testResult) return;
    setAiLoading(true);
    try {
      const res = await aiApi.interpretHypothesis(datasetId, { test_result: testResult });
      setAiInterpretation(res.data.interpretation);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyCorrection = async (method) => {
    setCorrectionMethod(method);
    if (historyResults.length === 0) return;
    try {
      const res = await hypothesisApi.correctPValues(datasetId, {
        results: historyResults,
        method
      });
      setHistoryResults(res.data.adjusted_results);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCustom = async () => {
    try {
      const res = await hypothesisApi.createCustom(datasetId, {
        independent_variable: customIndep,
        dependent_variable: customDep,
        test_type: customTest,
        alpha: parseFloat(customAlpha)
      });
      setHypotheses([res.data, ...hypotheses]);
      setActiveHypothesis(res.data);
      setShowCustomModal(false);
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
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Selected</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to formulate and test statistical hypotheses.</p>
      </div>
    );
  }

  const columns = previewData?.columns || [];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Statistical Hypothesis Testing Engine</span>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              SciPy & Statsmodels Powered
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Formulate testable research questions, verify mathematical assumptions, compute exact p-values & effect sizes, and adjust for multiple testing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCustomModal(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition shadow-sm"
          >
            + Custom Hypothesis
          </button>
          <button
            onClick={loadHypotheses}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Hypotheses</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Hypothesis Cards List (Left) vs Execution Dashboard (Right) */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Candidate Hypotheses Cards */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Testable Hypotheses ({hypotheses.length})</h3>
            <span className="text-[11px] text-slate-400">Click to inspect & run</span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
              <span>Scanning variable distributions & formulating hypotheses...</span>
            </div>
          ) : hypotheses.length > 0 ? (
            <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
              {hypotheses.map((hyp) => {
                const isSelected = activeHypothesis?.id === hyp.id;
                return (
                  <div
                    key={hyp.id}
                    onClick={() => {
                      setActiveHypothesis(hyp);
                      setTestResult(null);
                      setAiInterpretation(null);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-brand-50/70 dark:bg-brand-950/40 border-brand-500 shadow-md ring-1 ring-brand-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                        {hyp.title}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">
                        {hyp.suggested_test}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                      {hyp.research_question}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>{hyp.independent_variable} → {hyp.dependent_variable}</span>
                      <span className="text-brand-600 dark:text-brand-400 font-bold">α = {hyp.alpha || 0.05}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800">
              No hypotheses generated yet. Click <b>Generate Hypotheses</b> above.
            </div>
          )}
        </div>

        {/* Right: Hypothesis Details & Statistical Results Dashboard */}
        <div className="lg:col-span-7 space-y-6">
          {activeHypothesis ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              {/* Card Header & Test Trigger */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400">
                    <Scale className="w-3.5 h-3.5" />
                    <span>Selected Hypothesis Specification</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {activeHypothesis.title}
                  </h3>
                </div>

                <button
                  onClick={() => handleRunTest(activeHypothesis)}
                  disabled={testingLoading}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition self-start sm:self-auto"
                >
                  {testingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
                  <span>Execute Test in Python</span>
                </button>
              </div>

              {/* Research Question & Statement */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 space-y-2 text-xs">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Research Question:</span>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5">{activeHypothesis.research_question}</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                  <div>
                    <span className="font-bold text-slate-500 block">Null Hypothesis (H0):</span>
                    <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{activeHypothesis.null_hypothesis}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 block">Alternative Hypothesis (H1):</span>
                    <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{activeHypothesis.alternative_hypothesis}</span>
                  </div>
                </div>
              </div>

              {/* Assumptions & Rationale */}
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Assumptions Checked:</span>
                  <ul className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1 list-disc list-inside">
                    {activeHypothesis.required_assumptions?.map((assump, i) => (
                      <li key={i}>{assump}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Test Rationale:</span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {activeHypothesis.reason}
                  </p>
                </div>
              </div>

              {/* Statistical Execution Results Dashboard */}
              {testResult && (
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 animate-fadeIn">
                  {/* Decision Banner */}
                  <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                    testResult.is_significant
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100'
                  }`}>
                    <div className="flex items-center gap-3">
                      {testResult.is_significant ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                      )}
                      <div>
                        <span className="font-extrabold text-sm block">{testResult.decision}</span>
                        <p className="text-xs opacity-90 mt-0.5">{testResult.decision_text}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleAIInterpret}
                      disabled={aiLoading}
                      className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-xs font-bold shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-3.5 h-3.5 text-brand-500" />}
                      <span>AI Interpretation</span>
                    </button>
                  </div>

                  {/* Primary Statistical Metrics Table */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800">
                      <span className="text-[11px] font-medium text-slate-400">Test Statistic</span>
                      <p className="text-base font-mono font-extrabold text-slate-900 dark:text-white mt-0.5">
                        {testResult.test_statistic}
                      </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800">
                      <span className="text-[11px] font-medium text-slate-400">P-Value</span>
                      <p className={`text-base font-mono font-extrabold mt-0.5 ${testResult.is_significant ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {typeof testResult.p_value === 'number' ? (testResult.p_value < 0.0001 ? testResult.p_value.toExponential(4) : testResult.p_value.toFixed(4)) : testResult.p_value}
                      </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800">
                      <span className="text-[11px] font-medium text-slate-400">Significance Threshold</span>
                      <p className="text-base font-mono font-extrabold text-slate-900 dark:text-white mt-0.5">
                        α = {testResult.alpha}
                      </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800">
                      <span className="text-[11px] font-medium text-slate-400">Effect Size</span>
                      <p className="text-base font-mono font-extrabold text-slate-900 dark:text-white mt-0.5">
                        {testResult.effect_size?.cohens_d ?? testResult.effect_size?.value ?? 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Group Summary or Contingency Table */}
                  {testResult.groups_summary && (
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Sample Distribution by Subgroup:</h4>
                      <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
                        {testResult.groups_summary.map((g, i) => (
                          <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 space-y-1">
                            <span className="font-bold text-brand-600 dark:text-brand-400 font-sans block">{g.group}</span>
                            <div className="text-[11px] text-slate-500">
                              N = {g.n} | Mean = {g.mean ?? 'N/A'} | Std = {g.std ?? 'N/A'} | Median = {g.median ?? 'N/A'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* AI Structured Interpretation Display */}
                  {aiInterpretation && (
                    <div className="p-5 rounded-2xl bg-gradient-to-tr from-brand-50 to-indigo-50 dark:from-slate-850 dark:to-brand-950/40 border border-brand-200 dark:border-brand-900 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-brand-800 dark:text-brand-300">
                        <Bot className="w-4 h-4 text-brand-600" />
                        <span>AI Statistical Interpretation (Gemini)</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                        {aiInterpretation.executive_summary}
                      </p>
                      <div className="grid sm:grid-cols-2 gap-2 text-[11px] font-sans">
                        <div className="p-2.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-brand-100 dark:border-brand-900">
                          <b className="text-slate-800 dark:text-slate-200 block">Practical Significance:</b>
                          <span className="text-slate-600 dark:text-slate-400">{aiInterpretation.practical_significance}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-brand-100 dark:border-brand-900">
                          <b className="text-slate-800 dark:text-slate-200 block">Scientific / Business Action:</b>
                          <span className="text-slate-600 dark:text-slate-400">{aiInterpretation.actionable_takeaway}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="py-24 text-center text-slate-400 text-xs bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800">
              Select any candidate hypothesis on the left to review research design and execute statistical tests.
            </div>
          )}

          {/* Multiple Testing Correction Section matching Section 13 */}
          {historyResults.length > 1 && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Multiple Testing Correction</h3>
                  <p className="text-xs text-slate-400">Control family-wise error rate (FWER) or false discovery rate (FDR) across tests:</p>
                </div>
                <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                  {['benjamini_hochberg', 'bonferroni', 'holm'].map(m => (
                    <button
                      key={m}
                      onClick={() => handleApplyCorrection(m)}
                      className={`px-2.5 py-1 rounded-lg capitalize transition ${
                        correctionMethod === m
                          ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {m.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-850 text-slate-600 dark:text-slate-300">
                      <th className="p-2">Test Name</th>
                      <th className="p-2">Variables</th>
                      <th className="p-2">Raw P-Value</th>
                      <th className="p-2">Adjusted P-Value</th>
                      <th className="p-2">Corrected Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {historyResults.map((r, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-bold font-sans text-slate-800 dark:text-slate-200">{r.test_name}</td>
                        <td className="p-2 text-slate-500">{r.independent_variable} vs {r.dependent_variable}</td>
                        <td className="p-2 font-bold">{typeof r.p_value === 'number' ? r.p_value.toFixed(4) : r.p_value}</td>
                        <td className="p-2 text-brand-600 dark:text-brand-400 font-bold">{r.adjusted_p_value ?? 'Pending'}</td>
                        <td className="p-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.is_significant_after_correction ?? r.is_significant
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}>
                            {r.is_significant_after_correction ?? r.is_significant ? 'Significant' : 'Non-Significant'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom Hypothesis Builder Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-fadeIn">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Custom Hypothesis Builder</h3>
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Independent Variable (Group / Predictor):</label>
                <select
                  value={customIndep}
                  onChange={(e) => setCustomIndep(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                >
                  <option value="">Select feature...</option>
                  {columns.map(c => (
                    <option key={c.name} value={c.name}>{c.name} ({c.dtype})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Dependent Variable (Outcome):</label>
                <select
                  value={customDep}
                  onChange={(e) => setCustomDep(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                >
                  <option value="">Select feature...</option>
                  {columns.map(c => (
                    <option key={c.name} value={c.name}>{c.name} ({c.dtype})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Statistical Test:</label>
                  <select
                    value={customTest}
                    onChange={(e) => setCustomTest(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    <option value="Welch's t-test">Welch's t-test</option>
                    <option value="Independent two-sample t-test">Two-Sample t-test</option>
                    <option value="Mann-Whitney U test">Mann-Whitney U</option>
                    <option value="One-way ANOVA">One-way ANOVA</option>
                    <option value="Kruskal-Wallis test">Kruskal-Wallis</option>
                    <option value="Chi-square test of independence">Chi-Square Independence</option>
                    <option value="Pearson correlation test">Pearson Correlation</option>
                    <option value="Spearman correlation test">Spearman Correlation</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Significance Level (α):</label>
                  <select
                    value={customAlpha}
                    onChange={(e) => setCustomAlpha(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    <option value={0.05}>α = 0.05 (95% CI)</option>
                    <option value={0.01}>α = 0.01 (99% CI)</option>
                    <option value={0.001}>α = 0.001 (99.9% CI)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowCustomModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCustom}
                disabled={!customIndep || !customDep}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold transition shadow-sm"
              >
                Create Hypothesis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
