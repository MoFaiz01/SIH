import { X, LayoutDashboard, BarChart2, Users, FileText } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

const Sidebar = ({ open = false, onClose }: SidebarProps) => {
  const { pathname } = useLocation();

  const NavItem = ({ to, label, Icon }: { to: string; label: string; Icon: any }) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition hover:bg-gray-100 dark:hover:bg-gray-800 ${
          active ? 'bg-gray-100 dark:bg-gray-800 text-primary' : 'text-gray-700 dark:text-gray-200'
        }`}
        onClick={onClose}
      >
        <Icon className="h-5 w-5" />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <aside
      className={`fixed z-40 inset-y-0 left-0 w-72 transform bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-lg transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="flex items-center justify-between px-4 h-16 border-b border-gray-200 dark:border-gray-800">
        <span className="text-xl font-semibold tracking-tight"><span className="text-primary">Lok</span>Drishti</span>
        <button onClick={onClose} className="lg:hidden rounded-md p-1 hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Close sidebar">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="px-3 py-4 space-y-1">
        <NavItem to="/" label="Dashboard" Icon={LayoutDashboard} />
        <NavItem to="/analytics" label="Analytics" Icon={BarChart2} />
        <NavItem to="/users" label="Users" Icon={Users} />
        <NavItem to="/reports" label="Reports" Icon={FileText} />
      </nav>
    </aside>
  );
};

export default Sidebar;
