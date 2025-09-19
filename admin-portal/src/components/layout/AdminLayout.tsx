0
import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate, Outlet } from 'react-router-dom';

const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Check for saved preferences
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    const savedCompact = localStorage.getItem('compactMode') === 'true';
    const savedCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';

    setIsDarkMode(savedDarkMode);
    setIsCompact(savedCompact);
    setCollapsed(savedCollapsed);

    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }

    if (savedCompact) {
      document.body.classList.add('compact');
    }
  }, []);

  // Toggle sidebar collapse
  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
    localStorage.setItem('sidebarCollapsed', String(!collapsed));
  };

  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('darkMode', String(!isDarkMode));

    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Toggle compact mode
  const toggleCompactMode = () => {
    setIsCompact(!isCompact);
    localStorage.setItem('compactMode', String(!isCompact));

    if (!isCompact) {
      document.body.classList.add('compact');
    } else {
      document.body.classList.remove('compact');
    }
  };

  // Handle logout
  const handleLogout = () => {
    navigate('/login');
  };

  // Navigation items
  const menuItems = [
    { key: '/dashboard', icon: '📊', label: 'Dashboard', path: '/dashboard' },
    { key: '/reports', icon: '📄', label: 'Reports', path: '/reports' },
    { key: '/users', icon: '👥', label: 'Users', path: '/users' },
    { key: '/departments', icon: '🏢', label: 'Departments', path: '/departments' },
    { key: '/issues', icon: '⚠️', label: 'Issues', path: '/issues' },
    { key: '/map', icon: '🗺️', label: 'Map', path: '/map' },
    { key: '/settings', icon: '⚙️', label: 'Settings', path: '/settings' },
  ];

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 ${isCompact ? 'compact' : ''}`}>
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ${collapsed ? '-translate-x-full' : 'translate-x-0'}`}>
        <div className="flex items-center justify-center h-16 bg-gradient-to-r from-primary to-primary-dark text-white">
          <h1 className="text-xl font-bold">{collapsed ? 'SM' : 'Samadhan'}</h1>
        </div>

        <nav className="mt-8 px-4">
          {menuItems.map((item) => (
            <Link
              key={item.key}
              to={item.path}
              className={`sidebar-item ${location.pathname === item.key ? 'active' : ''}`}
            >
              <span className="text-lg mr-3">{item.icon}</span>
              <span className={`${collapsed ? 'hidden' : 'block'}`}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center justify-between">
            {!collapsed && <span className="text-sm text-gray-600 dark:text-gray-400">Dark Mode</span>}
            <button
              onClick={toggleDarkMode}
              className="w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full relative transition-colors duration-200"
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`}></div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${collapsed ? 'ml-0' : 'ml-64'}`}>
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-6">
          <button
            onClick={toggleCollapsed}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            <span className="text-xl">{collapsed ? '☰' : '✕'}</span>
          </button>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm">Compact</span>
              <button
                onClick={toggleCompactMode}
                className={`w-10 h-5 rounded-full relative transition-colors duration-200 ${isCompact ? 'bg-primary' : 'bg-gray-300'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${isCompact ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
              </button>
            </div>

            <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 relative">
              <span className="text-xl">🔔</span>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">5</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white">
                  <span className="text-sm font-medium">A</span>
                </div>
                <span className="text-sm font-medium">Admin User</span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                  <Link
                    to="/profile"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <span className="mr-3">👤</span>
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <span className="mr-3">⚙️</span>
                    Settings
                  </Link>
                  <hr className="my-2 border-gray-200 dark:border-gray-700" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <span className="mr-3">🚪</span>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-6 min-h-[calc(100vh-4rem)]">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-6">
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            Samadhan Admin Portal ©{new Date().getFullYear()} - v1.0.0
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;