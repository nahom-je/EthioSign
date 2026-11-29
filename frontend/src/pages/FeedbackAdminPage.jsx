import React, { useState, useEffect, useCallback } from 'react';
import { ThumbsUp, ThumbsDown, Download, RefreshCw, BarChart3, AlertCircle } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default function FeedbackAdminPage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = filter !== 'all' ? `?feedbackType=${filter}&limit=100` : '?limit=100';
      const res = await fetch(`${BACKEND_URL}/api/feedback${qs}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setItems(data.data || []);
    } catch (err) {
      setError(`Could not load feedback from backend: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const positiveCount = items.filter((i) => i.feedbackType === 'positive').length;
  const negativeCount = items.filter((i) => i.feedbackType === 'negative').length;
  const accuracyPct = items.length > 0 ? Math.round((positiveCount / items.length) * 100) : 0;

  const exportCsv = () => {
    const headers = ['Date', 'Predicted Gloss', 'Feedback', 'Confidence', 'Provider', 'Correct Gloss', 'Comment'];
    const rows = items.map((i) => [
      i.createdAt || '',
      i.predictedGloss || '',
      i.feedbackType || '',
      i.confidence ?? '',
      i.provider || '',
      i.correctGloss || '',
      (i.comment || '').replace(/"/g, '""')
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ethiosign-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Model Evaluation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Recognition Feedback Review</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Community accuracy ratings submitted from live EthSL recognition sessions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchFeedback}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={exportCsv}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <span className="text-xs font-semibold text-slate-500">Total Ratings</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{items.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-5">
          <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
            <ThumbsUp className="w-3.5 h-3.5" /> Accurate (👍)
          </span>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {positiveCount} <span className="text-sm font-medium">({accuracyPct}%)</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-5">
          <span className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
            <ThumbsDown className="w-3.5 h-3.5" /> Needs Improvement (👎)
          </span>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">{negativeCount}</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: 'All Feedback' },
          { id: 'positive', label: 'Positive 👍' },
          { id: 'negative', label: 'Negative 👎' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filter === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">Gloss</th>
                <th className="px-4 py-3 font-semibold">Rating</th>
                <th className="px-4 py-3 font-semibold">Confidence</th>
                <th className="px-4 py-3 font-semibold">Provider</th>
                <th className="px-4 py-3 font-semibold">Comment / Correction</th>
                <th className="px-4 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading feedback...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    No feedback entries recorded yet.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-slate-900 font-ethiopic text-sm">
                      {item.predictedGloss}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                        item.feedbackType === 'positive'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        {item.feedbackType === 'positive' ? '👍 Positive' : '👎 Negative'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.confidence != null ? `${Math.round(item.confidence * 100)}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 capitalize">{item.provider || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.correctGloss ? `Expected: ${item.correctGloss}` : item.comment || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {item.createdAt ? new Date(item.createdAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
