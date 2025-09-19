import { type ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  icon?: ReactNode;
  trend?: string;
}

const StatCard = ({ label, value, icon, trend }: StatCardProps) => {
  return (
    <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80 p-4 sm:p-5 transition hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500 dark:text-gray-400">{label}</div>
          <div className="mt-1 text-2xl font-semibold">{value}</div>
        </div>
        <div className="h-10 w-10 grid place-items-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
      {trend && <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">{trend}</div>}
    </div>
  );
};

export default StatCard;
