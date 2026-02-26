import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { BASE_URL } from './baseurl';
import {
  FileText, Download, LogOut, Sparkles,
  Calendar, Database, TrendingUp, DollarSign,
  ExternalLink, RefreshCw, AlertCircle, Upload
} from 'lucide-react';

export default function Files() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFiles = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${BASE_URL}/files`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFiles(res.data.files);
    } catch (e) {
      if (e?.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/');
      }
      setError(e?.response?.data?.error || 'Failed to load files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const logout = () => { localStorage.removeItem('token'); navigate('/'); };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Summary stats
  const totalRecords    = files.reduce((a, f) => a + (f.totalRecords    || 0), 0);
  const totalEnriched   = files.reduce((a, f) => a + (f.enrichedRecords || 0), 0);
  const totalSpent      = files.reduce((a, f) => a + (f.amountCharged   || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Navbar ── */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="./logo.jpg"
            alt="Logo"
            className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500"
            onError={e => e.target.style.display = 'none'}
          />
          <span className="text-lg font-bold text-gray-800">Data Enrichment</span>
          <span className="text-xs font-medium text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
            Enrichment Engine
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/upload"
            className="flex items-center gap-2 text-sm text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition-colors font-medium"
          >
            <Upload className="w-4 h-4" />
            New Upload
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 hover:border-gray-300 px-3 py-2 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">My Files</h1>
            <p className="text-gray-500 text-sm mt-1">All your enriched file history in one place</p>
          </div>
          <button
            onClick={fetchFiles}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 hover:border-gray-300 px-3 py-2 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        {!loading && files.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: FileText,    label: 'Total Files',      value: files.length,    color: 'text-blue-600',  bg: 'bg-blue-50'  },
              { icon: Database,    label: 'Total Records',    value: totalRecords,    color: 'text-purple-600', bg: 'bg-purple-50' },
              { icon: TrendingUp,  label: 'Total Enriched',   value: totalEnriched,   color: 'text-teal-600',  bg: 'bg-teal-50'  },
              { icon: DollarSign,  label: 'Total Spent',      value: `$${totalSpent.toFixed(2)}`, color: 'text-green-600', bg: 'bg-green-50' },
            ].map(c => (
              <div key={c.label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className={`w-8 h-8 ${c.bg} rounded-lg flex items-center justify-center mb-3`}>
                  <c.icon className={`w-4 h-4 ${c.color}`} />
                </div>
                <div className={`text-2xl font-extrabold ${c.color} leading-none mb-1`}>{c.value}</div>
                <div className="text-xs text-gray-400 font-medium">{c.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <svg className="animate-spin w-8 h-8 text-blue-500 mb-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <p className="text-gray-400 text-sm">Loading your files...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-4 rounded-xl mb-6">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && files.length === 0 && (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">No files yet</h3>
            <p className="text-gray-400 text-sm mb-6">Upload your first file to start enriching data with Data Enrichment.</p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors shadow-sm"
            >
              <Upload className="w-4 h-4" />
              Upload a File
            </Link>
          </div>
        )}

        {/* Files Table */}
        {!loading && !error && files.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-4">File</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-4">Date</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-4">Records</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-4">Enriched</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-4">Match</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-4">Charged</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-4">Download</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {files.map((file, i) => {
                    const matchRate = file.totalRecords
                      ? Math.round((file.enrichedRecords / file.totalRecords) * 100)
                      : 0;
                    return (
                      <tr key={file._id} className="hover:bg-gray-50 transition-colors">
                        {/* File name */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4 text-blue-500" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">
                                {file.originalName || `File #${i + 1}`}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-700">{formatDate(file.createdAt)}</p>
                          <p className="text-xs text-gray-400">{formatTime(file.createdAt)}</p>
                        </td>

                        {/* Total Records */}
                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-gray-800">{file.totalRecords}</span>
                        </td>

                        {/* Enriched */}
                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-teal-600">{file.enrichedRecords}</span>
                        </td>

                        {/* Match Rate */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-teal-400 rounded-full"
                                style={{ width: `${matchRate}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-gray-600">{matchRate}%</span>
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-gray-800">
                            ${(file.amountCharged || 0).toFixed(2)}
                          </span>
                        </td>

                        {/* Download */}
                        <td className="px-6 py-4">
                          {file.cloudinaryUrl ? (
                            <a
                              href={file.cloudinaryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download
                            </a>
                          ) : (
                            <span className="text-xs text-gray-300">Unavailable</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}