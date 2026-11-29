import React, { useState, useEffect } from 'react';
import {
  Table as TableIcon,
  Search,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Database,
  Hash,
  Calendar,
  Layers,
  AlertTriangle,
  Copy,
  HardDrive,
  RefreshCw
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { datasetApi } from '../services/api';

export default function DataPreview() {
  const { datasetId, previewData, setPreviewData, loading: globalLoading } = useDataset();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [sortBy, setSortBy] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCol, setFilterCol] = useState('');
  const [filterVal, setFilterVal] = useState('');
  const [visibleCols, setVisibleCols] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (previewData?.columns) {
      setVisibleCols(previewData.columns.map(c => c.name));
    }
  }, [previewData]);

  const fetchPreview = async (newPage = page, newPageSize = pageSize, sort = sortBy, dir = sortDir) => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await datasetApi.preview(datasetId, {
        page: newPage,
        page_size: newPageSize,
        sort_by: sort || undefined,
        sort_dir: dir,
        search: searchTerm || undefined,
        filter_col: filterCol || undefined,
        filter_val: filterVal || undefined
      });
      setPreviewData(res.data);
      setPage(newPage);
    } catch (err) {
      console.error('Failed to update preview:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (colName) => {
    let nextDir = 'asc';
    if (sortBy === colName) {
      nextDir = sortDir === 'asc' ? 'desc' : 'asc';
    }
    setSortBy(colName);
    setSortDir(nextDir);
    fetchPreview(page, pageSize, colName, nextDir);
  };

  const toggleColumnVisibility = (colName) => {
    if (visibleCols.includes(colName)) {
      if (visibleCols.length > 1) {
        setVisibleCols(visibleCols.filter(c => c !== colName));
      }
    } else {
      setVisibleCols([...visibleCols, colName]);
    }
  };

  if (!datasetId || !previewData) {
    return (
      <div className="text-center py-20 max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Dataset Uploaded</h3>
        <p className="text-xs text-slate-400">Please upload a dataset on the Data Insertion page to preview and inspect your data grid.</p>
      </div>
    );
  }

  const summary = previewData.summary || {};
  const columns = previewData.columns || [];
  const records = previewData.data || [];
  const pagination = previewData.pagination || {};

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Data Preview & Inspection</span>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
              {previewData.name} ({previewData.current_version})
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Examine tabular records, inspect schema constraints, sort columns, and filter records.
          </p>
        </div>

        <button
          onClick={() => fetchPreview(page, pageSize)}
          disabled={loading}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh View</span>
        </button>
      </div>

      {/* Summary Cards matching Section 6 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><TableIcon className="w-3 h-3" /> Rows</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.total_rows?.toLocaleString()}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><Layers className="w-3 h-3" /> Columns</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.total_columns}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><Hash className="w-3 h-3 text-brand-500" /> Numerical</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.numerical_features}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><Database className="w-3 h-3 text-amber-500" /> Categorical</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.categorical_features}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3 text-blue-500" /> Datetime</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.datetime_features}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-rose-500" /> Null Values</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.missing_values?.toLocaleString()}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><Copy className="w-3 h-3 text-indigo-500" /> Duplicates</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.duplicate_records?.toLocaleString()}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1"><HardDrive className="w-3 h-3" /> Memory</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{summary.memory_usage}</p>
        </div>
      </div>

      {/* Grid Controls (Search, Filter, Column Visibility) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Global Search */}
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search across all records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchPreview(1, pageSize)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Column Filter */}
          <div className="flex gap-2">
            <select
              value={filterCol}
              onChange={(e) => setFilterCol(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Filter by column...</option>
              {columns.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Value..."
              value={filterVal}
              onChange={(e) => setFilterVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchPreview(1, pageSize)}
              className="w-32 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              onClick={() => fetchPreview(1, pageSize)}
              className="px-4 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold rounded-xl hover:opacity-90 transition"
            >
              Apply Filter
            </button>
          </div>
        </div>

        {/* Column Visibility Pills */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap">Columns:</span>
          {columns.map(c => {
            const isVisible = visibleCols.includes(c.name);
            return (
              <button
                key={c.name}
                onClick={() => toggleColumnVisibility(c.name)}
                className={`text-[11px] font-medium px-2.5 py-1 rounded-lg border transition flex items-center gap-1.5 whitespace-nowrap ${
                  isVisible
                    ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    : 'bg-transparent border-dashed border-slate-200 dark:border-slate-800 text-slate-400 opacity-60'
                }`}
              >
                {isVisible ? <Eye className="w-3 h-3 text-slate-500" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Data Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <th className="py-3 px-4 w-12 font-mono text-slate-400">#</th>
                {columns.filter(c => visibleCols.includes(c.name)).map(col => (
                  <th
                    key={col.name}
                    onClick={() => handleSort(col.name)}
                    className="py-3 px-4 font-semibold cursor-pointer select-none hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">{col.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                          <span>{col.dtype}</span>
                          {col.null_count > 0 && (
                            <span className="text-amber-500">({col.null_count} nulls)</span>
                          )}
                        </div>
                      </div>
                      <div className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200">
                        {sortBy === col.name ? (
                          sortDir === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-brand-500" /> : <ArrowDown className="w-3.5 h-3.5 text-brand-500" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-40 group-hover:opacity-100" />
                        )}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
              {records.length > 0 ? (
                records.map((row, idx) => {
                  const rowNumber = (pagination.page - 1) * pagination.page_size + idx + 1;
                  return (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-4 text-slate-400 font-mono text-[11px] select-none">{rowNumber}</td>
                      {columns.filter(c => visibleCols.includes(c.name)).map(col => {
                        const val = row[col.name];
                        const isNull = val === null || val === undefined;
                        return (
                          <td key={col.name} className="py-2.5 px-4 whitespace-nowrap text-slate-700 dark:text-slate-200">
                            {isNull ? (
                              <span className="text-[11px] italic text-slate-300 dark:text-slate-600 select-none">null</span>
                            ) : typeof val === 'number' ? (
                              Number.isInteger(val) ? val.toLocaleString() : val.toFixed(3)
                            ) : (
                              String(val)
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={visibleCols.length + 1} className="py-12 text-center text-slate-400">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-slate-50/50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div>
            Showing <b>{Math.min((pagination.page - 1) * pagination.page_size + 1, pagination.total_rows)}</b> to{' '}
            <b>{Math.min(pagination.page * pagination.page_size, pagination.total_rows)}</b> of{' '}
            <b>{pagination.total_rows?.toLocaleString()}</b> filtered records
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  const s = Number(e.target.value);
                  setPageSize(s);
                  fetchPreview(1, s);
                }}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => fetchPreview(page - 1, pageSize)}
                disabled={page <= 1 || loading}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-semibold">
                Page {pagination.page} of {pagination.total_pages}
              </span>
              <button
                onClick={() => fetchPreview(page + 1, pageSize)}
                disabled={page >= pagination.total_pages || loading}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
