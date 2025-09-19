import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import './Users.css';
import { fetchUsers, setUserActive, setUserAdmin, type UserItem } from '../api/users';

const Users = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const PAGE_SIZE = 20;

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchUsers((page - 1) * PAGE_SIZE, PAGE_SIZE);
        setUsers(data);
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Failed to load users');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [page]);

  const filtered = useMemo(() => {
    if (!search) return users;
    const q = search.toLowerCase();
    return users.filter((u) => (u.email?.toLowerCase().includes(q) || (u.full_name?.toLowerCase().includes(q))));
  }, [users, search]);

  async function toggleAdmin(u: UserItem) {
    const prev = [...users];
    try {
      setUsers((cur) => cur.map((x) => (x.id === u.id ? { ...x, is_admin: !u.is_admin } : x)));
      await setUserAdmin(u.id, !u.is_admin);
    } catch (e: any) {
      setUsers(prev);
      setError(e?.response?.data?.detail || 'Failed to update admin status');
    }
  }

  async function toggleActive(u: UserItem) {
    const prev = [...users];
    try {
      setUsers((cur) => cur.map((x) => (x.id === u.id ? { ...x, is_active: !u.is_active } : x)));
      await setUserActive(u.id, !u.is_active);
    } catch (e: any) {
      setUsers(prev);
      setError(e?.response?.data?.detail || 'Failed to update active status');
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Users</h1>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </div>
        )}

        <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">All Users</h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="h-9 w-56 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr className="text-left text-gray-600 dark:text-gray-300">
                  <th className="px-4 sm:px-6 py-3 font-medium">Name</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Email</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Admin</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Active</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 sm:px-6 py-6 text-center text-gray-500">Loading...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 sm:px-6 py-6 text-center text-gray-500">No users</td>
                  </tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50/60 dark:hover:bg-gray-800/50 transition">
                      <td className="px-4 sm:px-6 py-3 font-medium">{u.full_name || '—'}</td>
                      <td className="px-4 sm:px-6 py-3">{u.email}</td>
                      <td className="px-4 sm:px-6 py-3">
                        <label className="inline-flex items-center gap-2">
                          <input type="checkbox" checked={u.is_admin} onChange={() => toggleAdmin(u)} />
                          <span className="text-xs">Admin</span>
                        </label>
                      </td>
                      <td className="px-4 sm:px-6 py-3">
                        <label className="inline-flex items-center gap-2">
                          <input type="checkbox" checked={u.is_active} onChange={() => toggleActive(u)} />
                          <span className="text-xs">Active</span>
                        </label>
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
                disabled={page === 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-sm disabled:opacity-50"
              >
                Prev
              </button>
              <button
                disabled={loading || users.length < PAGE_SIZE}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1 text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Users;
