import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell, Legend } from 'recharts';

interface Props<T> {
  data: T[];
  nameKey: keyof T;
  valueKey: keyof T;
  colors?: string[];
}

const defaultColors = ['#4f46e5', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

function SimplePieChart<T extends Record<string, any>>({ data, nameKey, valueKey, colors = defaultColors }: Props<T>) {
  return (
    <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80 p-4">
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={data} dataKey={valueKey as string} nameKey={nameKey as string} outerRadius={100} innerRadius={60} paddingAngle={2}>
            {data.map((_, idx) => (
              <Cell key={`cell-${idx}`} fill={colors[idx % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SimplePieChart;
