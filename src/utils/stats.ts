import type { Budget, Expense, ExpenseCategory } from '../types';

export interface MonthSummary {
  income: number;
  expense: number;
}

export function summarizeMonth(expenses: Expense[], month: string): MonthSummary {
  let income = 0;
  let expense = 0;
  for (const e of expenses) {
    if (!e.date.startsWith(month)) continue;
    if (e.type === 'income') income += e.amount;
    else expense += e.amount;
  }
  return { income, expense };
}

export function monthlyTotals(expenses: Expense[], year: number): Array<{ month: string; total: number }> {
  const map = new Map<string, number>();
  for (const e of expenses) {
    if (e.type !== 'expense' || !e.date.startsWith(String(year))) continue;
    const key = e.date.slice(0, 7);
    map.set(key, (map.get(key) ?? 0) + e.amount);
  }
  const out: Array<{ month: string; total: number }> = [];
  for (let m = 1; m <= 12; m++) {
    const key = `${year}-${String(m).padStart(2, '0')}`;
    out.push({ month: key, total: map.get(key) ?? 0 });
  }
  return out;
}

export function categoryTotals(
  expenses: Expense[],
  categories: ExpenseCategory[],
): Array<{ category: string; total: number }> {
  const map = new Map<number, number>();
  for (const e of expenses) {
    if (e.type !== 'expense') continue;
    map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + e.amount);
  }
  return categories
    .filter((c) => c.type === 'expense' && !c.deletedAt)
    .map((c) => ({ category: c.name, total: map.get(c.id!) ?? 0 }))
    .filter((x) => x.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function budgetVsActual(
  budgets: Budget[],
  expenses: Expense[],
  categories: ExpenseCategory[],
  month: string,
): Array<{ category: string; budget: number; actual: number }> {
  const actualMap = new Map<number | null, number>();
  let monthExpenseTotal = 0;
  for (const e of expenses) {
    if (e.type !== 'expense' || !e.date.startsWith(month)) continue;
    monthExpenseTotal += e.amount;
    actualMap.set(e.categoryId, (actualMap.get(e.categoryId) ?? 0) + e.amount);
  }
  return budgets
    .filter((b) => b.month === month)
    .map((b) => ({
      category:
        b.categoryId === null
          ? '总预算'
          : (categories.find((c) => c.id === b.categoryId)?.name ?? '未知分类'),
      budget: b.amount,
      actual: b.categoryId === null ? monthExpenseTotal : (actualMap.get(b.categoryId) ?? 0),
    }));
}
