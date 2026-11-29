import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileSpreadsheet,
  FileText,
  FileCode,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Database,
  Trash2,
  Loader2,
  Table,
  Layers,
  HelpCircle
} from 'lucide-react';
import { datasetApi } from '../services/api';
import { useDataset } from '../context/DatasetContext';

const supportedFormats = [
  { ext: 'CSV', label: 'Comma-Separated Values', icon: FileSpreadsheet, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50' },
  { ext: 'XLSX / XLS', label: 'Microsoft Excel', icon: FileSpreadsheet, color: 'text-green-600 bg-green-50 dark:bg-green-950/50' },
  { ext: 'JSON / JSONL', label: 'JavaScript Object Notation', icon: FileCode, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/50' },
  { ext: 'TXT', label: 'Delimited Text Format', icon: FileText, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/50' },
  { ext: 'PARQUET', label: 'Columnar Parquet Storage', icon: Database, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/50' },
];

export default function DataInsertion() {
  const navigate = useNavigate();
  const {
    selectDataset,
    refreshDatasetList,
    datasetId,
    activeDataset,
    previewData,
    loadSampleDataset
  } = useDataset();

  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const onDrop = async (acceptedFiles) => {
    if (!acceptedFiles || acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    setSelectedFile(file);
    setErrorMessage(null);
    setUploadSuccess(false);

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setUploadProgress(10);

    try {
      const res = await datasetApi.upload(formData, (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percent);
      });

      setUploadSuccess(true);
      await refreshDatasetList();
      await selectDataset(res.data.dataset_id);
    } catch (err) {
      setErrorMessage(err.response?.data?.detail || err.message || 'File upload failed.');
      setUploadSuccess(false);
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: 100 * 1024 * 1024, // 100MB
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/json': ['.json', '.jsonl'],
      'text/plain': ['.txt'],
      'application/octet-stream': ['.parquet']
    }
  });

  const handleSampleLoad = async (type) => {
    setUploading(true);
    setErrorMessage(null);
    try {
      await loadSampleDataset(type);
      setUploadSuccess(true);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load sample dataset.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
      {/* Page Heading matching prompt Section 4 */}
      <div className="text-center max-w-2xl mx-auto pt-4 space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
          <Sparkles className="w-3.5 h-3.5 text-brand-500" />
          <span>Stage 1: Dataset Insertion</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Start Your Data Science Journey
        </h1>
        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
          Upload your dataset to explore, clean, analyze, test hypotheses, and build predictive models with AI.
        </p>
      </div>

      {/* Main Drag & Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-3xl p-10 sm:p-14 text-center cursor-pointer transition-all duration-200 bg-white dark:bg-slate-900 ${
          isDragActive
            ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-950/30 scale-[1.01]'
            : 'border-slate-300 dark:border-slate-700 hover:border-brand-400 dark:hover:border-brand-600 shadow-sm hover:shadow-md'
        }`}
      >
        <input {...getInputProps()} />
        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 mx-auto flex items-center justify-center text-white shadow-lg shadow-brand-500/25">
            {uploading ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              <UploadCloud className="w-8 h-8" />
            )}
          </div>

          <div>
            <p className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isDragActive ? "Drop the file here..." : "Drag & drop your dataset here, or browse"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports CSV, Excel (XLSX, XLS), JSON, JSONL, TXT, Parquet up to 100MB
            </p>
          </div>

          <button
            type="button"
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition shadow-sm"
          >
            Browse Files from Computer
          </button>
        </div>
      </div>

      {/* Upload Progress Bar */}
      {uploading && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Uploading {selectedFile ? selectedFile.name : 'Dataset'}...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-600 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Notifications */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Sample Datasets Option */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Need a sample dataset to test?</h3>
            <p className="text-xs text-slate-400">Load a pre-configured, structured dataset with known statistical properties.</p>
          </div>
          <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800">
            One-Click Benchmarks
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <button
            onClick={() => handleSampleLoad('churn')}
            disabled={uploading}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-600 text-left transition group hover:shadow-sm bg-slate-50/50 dark:bg-slate-850"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                Customer Churn & Spending Analytics
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-brand-600 transition" />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Binary classification & hypothesis testing on customer tenure, monthly charges, contract type, and churn.
            </p>
          </button>

          <button
            onClick={() => handleSampleLoad('housing')}
            disabled={uploading}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-600 text-left transition group hover:shadow-sm bg-slate-50/50 dark:bg-slate-850"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                Housing Market Prices & Valuation
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-brand-600 transition" />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Regression modeling on square footage, bedrooms, year built, neighborhood distance, and price USD.
            </p>
          </button>
        </div>
      </div>

      {/* Immediate Post-Upload Dataset Summary and Quick Action */}
      {previewData && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-emerald-200 dark:border-emerald-900/50 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{previewData.name}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                    Uploaded & Validated
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {previewData.summary?.total_rows?.toLocaleString()} rows × {previewData.summary?.total_columns} columns | {previewData.summary?.file_size}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/preview')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition group"
            >
              <span>Explore Data Preview</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </button>
          </div>

          {/* Quick Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[11px] font-medium text-slate-400">Total Records</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {previewData.summary?.total_rows?.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[11px] font-medium text-slate-400">Numerical Features</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {previewData.summary?.numerical_features}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[11px] font-medium text-slate-400">Categorical Features</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {previewData.summary?.categorical_features}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[11px] font-medium text-slate-400">Missing Values</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {previewData.summary?.missing_values?.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Supported Formats Legend */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Supported Data Standards</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {supportedFormats.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.ext}
                className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5"
              >
                <div className={`p-2 rounded-xl ${f.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{f.ext}</div>
                  <div className="text-[10px] text-slate-400 truncate">{f.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
