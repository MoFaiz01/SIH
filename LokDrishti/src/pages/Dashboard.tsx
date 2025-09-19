import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import SimpleBarChart from '../components/charts/SimpleBarChart';
import SimpleLineChart from '../components/charts/SimpleLineChart';
import SimplePieChart from '../components/charts/SimplePieChart';
import { fetchDashboard, fetchReportsByCategory, fetchReportsByStatus, fetchReportsTimeline } from '../api/analytics';
import { fetchRecentReports, type ReportItem } from '../api/reports';
import { BarChart3, CheckCircle2, Clock4, Loader2 } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState<number>(30);

  const [summary, setSummary] = useState({
    total_reports: 0,
    pending_reports: 0,
    resolved_reports: 0,
    in_progress_reports: 0,
  });
  const [categoryData, setCategoryData] = useState<{ category: string; count: number }[]>([]);
  const [statusData, setStatusData] = useState<{ status: string; count: number }[]>([]);
  const [timelineData, setTimelineData] = useState<{ date: string; count: number }[]>([]);
  const [recent, setRecent] = useState<ReportItem[]>([]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const [dash, cats, sts, tl, rec] = await Promise.all([
          fetchDashboard(days),
          fetchReportsByCategory(days),
          fetchReportsByStatus(days),
          fetchReportsTimeline(days),
          fetchRecentReports(10),
        ]);
        setSummary(dash.summary);
        setCategoryData(cats.data);
        setStatusData(sts.data);
        setTimelineData(tl.data);
        setRecent(rec);
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [days]);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Dashboard</h1>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500 dark:text-gray-400">Range</label>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="h-9 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {[7, 30, 90].map((d) => (
                <option key={d} value={d}>{d} days</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </div>
        )}

        {/* Stats */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80 p-4 animate-pulse">
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded" />
                <div className="mt-3 h-6 w-20 bg-gray-200 dark:bg-gray-800 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Reports" value={summary.total_reports} icon={<BarChart3 className="h-5 w-5" />} />
            <StatCard label="Pending" value={summary.pending_reports} icon={<Clock4 className="h-5 w-5" />} />
            <StatCard label="In Progress" value={summary.in_progress_reports} icon={<Loader2 className="h-5 w-5" />} />
            <StatCard label="Resolved" value={summary.resolved_reports} icon={<CheckCircle2 className="h-5 w-5" />} />
          </div>
        )}

        {/* Charts */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={`rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80 p-4 animate-pulse ${i === 2 ? 'lg:col-span-2' : ''}`}>
                <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SimpleBarChart data={categoryData} xKey="category" yKey="count" />
            <SimplePieChart data={statusData} nameKey="status" valueKey="count" />
            <div className="lg:col-span-2">
              <SimpleLineChart data={timelineData} xKey="date" yKey="count" />
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Activity</h2>
            <a href="/reports" className="text-sm text-primary hover:underline">View all</a>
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
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 sm:px-6 py-6 text-center text-gray-500">Loading...</td>
                  </tr>
                ) : recent.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 sm:px-6 py-6 text-center text-gray-500">No recent reports</td>
                  </tr>
                ) : (
                  recent.map((r) => (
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
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
