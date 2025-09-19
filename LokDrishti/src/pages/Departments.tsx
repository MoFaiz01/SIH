import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import './Departments.css';
import { fetchDepartmentPerformance, type DepartmentPerformanceItem } from '../api/analytics';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const Departments = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<DepartmentPerformanceItem[]>([]);
  const topByRate = useMemo(() => [...rows].sort((a,b) => b.resolution_rate - a.resolution_rate).slice(0,5), [rows]);
  const topByAvg = useMemo(() => [...rows].sort((a,b) => b.avg_resolution_hours - a.avg_resolution_hours).slice(0,5), [rows]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchDepartmentPerformance();
        setRows(data);
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Failed to load department performance');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Departments</h1>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </div>
        )}

        {/* Mini charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80 p-4">
            <div className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-300">Top Resolution Rates</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topByRate}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-800" />
                <XAxis dataKey="department" tick={{ fontSize: 12 }} stroke="#9ca3af" interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <Tooltip />
                <Bar dataKey="resolution_rate" fill="#4f46e5" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80 p-4">
            <div className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-300">Avg Resolution Hours</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topByAvg}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-800" />
                <XAxis dataKey="department" tick={{ fontSize: 12 }} stroke="#9ca3af" interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <Tooltip />
                <Bar dataKey="avg_resolution_hours" fill="#06b6d4" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold">Department Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr className="text-left text-gray-600 dark:text-gray-300">
                  <th className="px-4 sm:px-6 py-3 font-medium">Department</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Total Reports</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Resolved</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Resolution Rate</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Avg Resolution (hrs)</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 sm:px-6 py-6 text-center text-gray-500">Loading...</td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 sm:px-6 py-6 text-center text-gray-500">No data</td>
                  </tr>
                ) : (
                  rows.map((d, idx) => (
                    <tr key={idx} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50/60 dark:hover:bg-gray-800/50 transition">
                      <td className="px-4 sm:px-6 py-3 font-medium">{d.department}</td>
                      <td className="px-4 sm:px-6 py-3">{d.total_reports}</td>
                      <td className="px-4 sm:px-6 py-3">{d.resolved_count}</td>
                      <td className="px-4 sm:px-6 py-3">{d.resolution_rate}%</td>
                      <td className="px-4 sm:px-6 py-3">{d.avg_resolution_hours}</td>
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

export default Departments;
