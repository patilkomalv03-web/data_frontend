import React, { useState } from 'react';
import {
  FileText,
  Download,
  FileSpreadsheet,
  FileCode,
  CheckCircle2,
  Clock,
  Sparkles,
  Database,
  Loader2,
  Printer,
  Share2
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { reportApi } from '../services/api';

const availableSections = [
  { id: 'overview', label: '1. Dataset Information & Executive Summary', default: true },
  { id: 'understanding', label: '2. Schema Understanding & Data Quality Assessment', default: true },
  { id: 'eda', label: '3. Exploratory Data Analysis & Descriptive Statistics', default: true },
  { id: 'cleaning', label: '4. Data Cleaning Audit Trail & Version Lineage', default: true },
  { id: 'hypotheses', label: '5. Statistical Hypothesis Testing & Effect Sizes', default: true },
  { id: 'models', label: '6. Machine Learning Model Benchmark & Evaluation', default: true },
  { id: 'ai_insights', label: '7. AI-Powered Insights & Scientific Recommendations', default: true }
];

export default function Reports() {
  const { datasetId, activeDataset, updateStepStatus } = useDataset();

  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [selectedSections, setSelectedSections] = useState(availableSections.map(s => s.id));
  const [generating, setGenerating] = useState(false);
  const [generatedReports, setGeneratedReports] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);

  const toggleSection = (id) => {
    if (selectedSections.includes(id)) {
      if (selectedSections.length > 1) {
        setSelectedSections(selectedSections.filter(s => s !== id));
      }
    } else {
      setSelectedSections([...selectedSections, id]);
    }
  };

  const handleGenerateReport = async () => {
    if (!datasetId) return;
    setGenerating(true);
    setErrorMsg(null);
    try {
      const res = await reportApi.generate(datasetId, {
        format: selectedFormat,
        sections: selectedSections
      });
      setGeneratedReports([res.data, ...generatedReports]);
      updateStepStatus('reports', 'completed');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message);
    } finally {
      setGenerating(false);
    }
  };

  if (!datasetId) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Selected</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to generate professional reports.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <span>Comprehensive Report Generation & Export</span>
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
            Publishing Engine
          </span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Export publication-grade PDF data science documents, multi-tab Excel workbooks, cleaned CSVs, or full JSON artifacts.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Configuration Form */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Export Format & Sections</h3>
            <p className="text-xs text-slate-400">Configure report structure:</p>
          </div>

          {/* Format Selector Pills */}
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            {[
              { id: 'pdf', label: 'PDF Document', icon: FileText },
              { id: 'xlsx', label: 'Excel Workbook', icon: FileSpreadsheet },
              { id: 'csv', label: 'Cleaned CSV', icon: Database },
              { id: 'json', label: 'Full JSON Bundle', icon: FileCode }
            ].map(fmt => {
              const Icon = fmt.icon;
              return (
                <button
                  key={fmt.id}
                  onClick={() => setSelectedFormat(fmt.id)}
                  className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                    selectedFormat === fmt.id
                      ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/20'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px] font-bold">{fmt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sections Checkboxes (for PDF & Excel) */}
          {['pdf', 'xlsx', 'json'].includes(selectedFormat) && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Include Sections:
              </span>
              {availableSections.map(s => {
                const checked = selectedSections.includes(s.id);
                return (
                  <label key={s.id} className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSection(s.id)}
                      className="rounded text-brand-600 focus:ring-brand-500"
                    />
                    <span>{s.label}</span>
                  </label>
                );
              })}
            </div>
          )}

          <button
            onClick={handleGenerateReport}
            disabled={generating}
            className="w-full py-3.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-brand-500/25 transition flex items-center justify-center gap-2 mt-4"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Compiling Report in Python...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Generate & Download Report</span>
              </>
            )}
          </button>
        </div>

        {/* Right: Generated Reports History & Downloads */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Generated Reports Archive</h3>
              <p className="text-xs text-slate-400">Directly download compiled data science deliverables.</p>
            </div>
            <span className="text-xs font-mono text-slate-400">{generatedReports.length} reports generated</span>
          </div>

          {generatedReports.length > 0 ? (
            <div className="space-y-3">
              {generatedReports.map((rep) => (
                <div
                  key={rep.report_id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-600 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white font-mono">{rep.filename}</h4>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        Format: {rep.format?.toUpperCase()} | {(rep.file_size / 1024).toFixed(1)} KB | {new Date(rep.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>

                  <a
                    href={rep.download_url}
                    download={rep.filename}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center text-slate-400 text-xs">
              No reports compiled in this session yet. Select desired format and sections on the left, then click <b>Generate & Download Report</b>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
