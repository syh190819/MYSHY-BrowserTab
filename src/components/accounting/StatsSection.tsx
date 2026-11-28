import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import type { Budget, Expense, ExpenseCategory } from '../../types';
import { budgetVsActual, categoryTotals, monthlyTotals } from '../../utils/stats';
import { formatMoney } from '../../utils/helpers';
import { chartColors, useResolvedTheme } from '../../hooks/useResolvedTheme';

interface Props {
  expenses: Expense[];
  categories: ExpenseCategory[];
  budgets: Budget[];
  month: string;
}

export default function StatsSection({ expenses, categories, budgets, month }: Props) {
  const theme = useResolvedTheme();
  const c = chartColors(theme);
  const year = Number(month.slice(0, 4));
  const trend = monthlyTotals(expenses, year);
  const pie = categoryTotals(expenses, categories);
  const bar = budgetVsActual(budgets, expenses, categories, month);

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <div className="card">
        <div className="card-title">月度支出趋势（{year}）</div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tickFormatter={(v: string) => v.slice(5)} tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v: number) => `¥${v}`} tick={{ fontSize: 12 }} width={70} />
            <Tooltip formatter={(value: number | string) => [formatMoney(Number(value)), '支出']} />
            <Line type="monotone" dataKey="total" stroke={c.line} strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="card-title">分类支出分布（{month}）</div>
        {pie.length === 0 ? (
          <div className="empty">暂无数据</div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pie}
                dataKey="total"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
              >
                {pie.map((_, i) => (
                  <Cell key={i} fill={c.pie[i % c.pie.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number | string) => [formatMoney(Number(value)), '支出']} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <div className="card-title">预算 vs 实际（{month}）</div>
        {bar.length === 0 ? (
          <div className="empty">暂无预算数据</div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={bar}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
              <XAxis dataKey="category" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} width={70} />
              <Tooltip
                formatter={(value: number | string, name: string) => [
                  formatMoney(Number(value)),
                  name === 'budget' ? '预算' : '实际',
                ]}
              />
              <Legend formatter={(v: string) => (v === 'budget' ? '预算' : '实际')} />
              <Bar dataKey="budget" fill={c.barAlt} radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" fill={c.bar} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
