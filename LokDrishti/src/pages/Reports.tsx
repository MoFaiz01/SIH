import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import './Reports.css';
import { fetchReports, updateReport, type ReportItem } from '../api/reports';
import { fetchDepartments, type DepartmentItem } from '../api/departments';
import { ChevronLeft, ChevronRight, Loader2, Eye, Save, X } from 'lucide-react';

const PAGE_SIZE = 10;
const STATUS_OPTIONS = ['submitted','acknowledged','in_progress','resolved','rejected'] as const;

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<ReportItem | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [exportDays, setExportDays] = useState<number>(30);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchReports({
          skip: (page - 1) * PAGE_SIZE,
          limit: PAGE_SIZE,
          status_filter: statusFilter ? (statusFilter as any) : undefined,
          category: categoryFilter || undefined,
          department_id: departmentId ? Number(departmentId) : undefined,
        });
        setReports(data);
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Failed to load reports');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [page, statusFilter, categoryFilter, departmentId]);

  useEffect(() => {
    let mounted = true;
    async function loadDepartments() {
      try {
        const list = await fetchDepartments();
        if (mounted) setDepartments(list);
      } catch (e) {
        // ignore dept load errors in UI
      }
    }
    loadDepartments();
    return () => { mounted = false; };
  }, []);

  async function exportCsv(type: 'summary' | 'category' | 'status' | 'department') {
    try {
      setError(null);
      const { default: api } = await import('../api/axios');
      const res = await api.get(`/api/analytics/export/csv`, {
        params: { days: exportDays, report_type: type },
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `samadhan_analytics_${type}_${exportDays}days.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Failed to export CSV');
    }
  }

  function openDrawer(r: ReportItem) {
    setSelected(r);
    setAdminNotes(r.admin_notes ?? '');
    setResolutionNotes(r.resolution_notes ?? '');
    setDrawerOpen(true);
  }

  async function saveNotes() {
    if (!selected) return;
    const prev = [...reports];
    try {
      setReports((cur) => cur.map((r) => (r.id === selected.id ? { ...r, admin_notes: adminNotes, resolution_notes: resolutionNotes } : r)));
      await updateReport(selected.id, { admin_notes: adminNotes, resolution_notes: resolutionNotes } as any);
      setDrawerOpen(false);
    } catch (e: any) {
      setReports(prev);
      setError(e?.response?.data?.detail || 'Failed to save notes');
    }
  }

  const canPrev = useMemo(() => page > 1, [page]);
  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => p + 1);

  async function onUpdate(reportId: number, payload: Partial<{ status: string; priority: string }>) {
    const prev = [...reports];
    try {
      setReports((curr) => curr.map((r) => (r.id === reportId ? { ...r, ...payload } as any : r)));
      await updateReport(reportId, payload as any);
    } catch (e: any) {
      setReports(prev);
      setError(e?.response?.data?.detail || 'Failed to update report');
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Reports</h1>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </div>
        )}

        <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-lg font-semibold">All Reports</h2>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={categoryFilter}
                  onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                  placeholder="Filter by category..."
                  className="h-9 w-44 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                  className="h-9 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">All Statuses</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.replace('_',' ')}</option>
                  ))}
                </select>
                <select
                  value={departmentId}
                  onChange={(e) => { setDepartmentId(e.target.value); setPage(1); }}
                  className="h-9 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={String(d.id)}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr className="text-left text-gray-600 dark:text-gray-300">
                  <th className="px-4 sm:px-6 py-3 font-medium">Title</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Category</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Status</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Priority</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Created</th>
                  <th className="px-4 sm:px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 sm:px-6 py-6 text-center text-gray-500">Loading...</td>
                  </tr>
                ) : reports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 sm:px-6 py-6 text-center text-gray-500">No reports</td>
                  </tr>
                ) : (
                  reports.map((r) => (
                    <tr key={r.id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50/60 dark:hover:bg-gray-800/50 transition">
                      <td className="px-4 sm:px-6 py-3 font-medium">{r.title}</td>
                      <td className="px-4 sm:px-6 py-3">{r.category}</td>
                      <td className="px-4 sm:px-6 py-3">
                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          String(r.status).toLowerCase() === 'resolved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                          : String(r.status).toLowerCase() === 'in_progress' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                          : String(r.status).toLowerCase() === 'acknowledged' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                          : String(r.status).toLowerCase() === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                        }`}>{String(r.status).toLowerCase().replace('_',' ')}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-3">
                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          String(r.priority).toLowerCase() === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                          : String(r.priority).toLowerCase() === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                          : String(r.priority).toLowerCase() === 'medium' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                        }`}>{String(r.priority).toLowerCase()}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-3">{new Date(r.created_at).toLocaleString()}</td>
                      <td className="px-4 sm:px-6 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={String(r.status).toLowerCase()}
                            onChange={(e) => onUpdate(r.id, { status: e.target.value })}
                            className="h-8 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 text-xs"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>{s.replace('_',' ')}</option>
                            ))}
                          </select>
                          <select
                            value={String(r.priority).toLowerCase()}
                            onChange={(e) => onUpdate(r.id, { priority: e.target.value })}
                            className="h-8 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 text-xs"
                          >
                            {['low','medium','high','critical'].map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => openDrawer(r)}
                            className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs hover:bg-gray-50 dark:hover:bg-gray-800"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-t border-gray-200 dark:border-gray-800">
            <div className="text-xs text-gray-500">Page {page}</div>
            <div className="flex items-center gap-2">
              <button
                disabled={!canPrev || loading}
                onClick={goPrev}
                className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-sm disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                disabled={loading || reports.length < PAGE_SIZE}
                onClick={goNext}
                className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-sm disabled:opacity-50"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            </div>
          </div>
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-t border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Export:</span>
              <select
                value={exportDays}
                onChange={(e) => setExportDays(Number(e.target.value))}
                className="h-8 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 text-xs"
              >
                {[7,30,90].map(d => <option key={d} value={d}>{d} days</option>)}
              </select>
              <button onClick={() => exportCsv('summary')} className="rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs hover:bg-gray-50 dark:hover:bg-gray-800">Summary</button>
              <button onClick={() => exportCsv('category')} className="rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs hover:bg-gray-50 dark:hover:bg-gray-800">Category</button>
              <button onClick={() => exportCsv('status')} className="rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs hover:bg-gray-50 dark:hover:bg-gray-800">Status</button>
              <button onClick={() => exportCsv('department')} className="rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs hover:bg-gray-50 dark:hover:bg-gray-800">Department</button>
            </div>
          </div>
        </div>
      
        {/* Drawer */}
        {drawerOpen && selected && (
          <div className="fixed inset-0 z-40">
            <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
            <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white dark:bg-gray-900 shadow-xl ring-1 ring-gray-200/60 dark:ring-gray-800/80">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
                <h3 className="text-lg font-semibold">Report Details</h3>
                <button onClick={() => setDrawerOpen(false)} className="rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-5 space-y-4 overflow-y-auto h-[calc(100%-56px-60px)]">
                <div>
                  <div className="text-sm text-gray-500">Title</div>
                  <div className="font-medium">{selected.title}</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-gray-500">Category</div>
                    <div className="capitalize">{selected.category}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Status</div>
                    <div className="capitalize">{String(selected.status).toLowerCase()}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Priority</div>
                    <div className="capitalize">{String(selected.priority).toLowerCase()}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Created</div>
                    <div>{new Date(selected.created_at).toLocaleString()}</div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Admin Notes</label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Resolution Notes</label>
                  <textarea
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-200 dark:border-gray-800">
                <button onClick={() => setDrawerOpen(false)} className="rounded-md border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm">Cancel</button>
                <button onClick={saveNotes} className="inline-flex items-center gap-2 rounded-md bg-primary text-white px-3 py-2 text-sm hover:bg-primary-600">
                  <Save className="h-4 w-4" /> Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
