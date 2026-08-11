import { describe, it, expect } from 'vitest';
import { summarizeMonth, monthlyTotals, categoryTotals, budgetVsActual } from '../src/utils/stats';
import type { Budget, Expense, ExpenseCategory } from '../src/types';

const cat = (id: number, name: string, type: 'income' | 'expense'): ExpenseCategory => ({
  id,
  name,
  type,
  sort: 0,
  deletedAt: null,
});

const exp = (over: Partial<Expense>): Expense => ({
  id: 1,
  type: 'expense',
  amount: 10,
  categoryId: 1,
  date: '2026-08-01',
  note: '',
  createdAt: '2026-08-01T00:00:00.000Z',
  deletedAt: null,
  ...over,
});

describe('stats', () => {
  it('summarizeMonth 汇总当月收支', () => {
    const expenses = [
      exp({ type: 'expense', amount: 30, date: '2026-08-05' }),
      exp({ type: 'income', amount: 100, date: '2026-08-02' }),
      exp({ type: 'expense', amount: 20, date: '2026-07-31' }),
    ];
    expect(summarizeMonth(expenses, '2026-08')).toEqual({ income: 100, expense: 30 });
  });

  it('monthlyTotals 输出全年 12 个月', () => {
    const expenses = [
      exp({ type: 'expense', amount: 10, date: '2026-03-15' }),
      exp({ type: 'income', amount: 999, date: '2026-03-15' }),
    ];
    const result = monthlyTotals(expenses, 2026);
    expect(result).toHaveLength(12);
    expect(result[2]).toEqual({ month: '2026-03', total: 10 });
    expect(result[0]).toEqual({ month: '2026-01', total: 0 });
  });

  it('categoryTotals 只统计支出并排序', () => {
    const categories = [cat(1, '餐饮', 'expense'), cat(2, '购物', 'expense'), cat(3, '工资', 'income')];
    const expenses = [
      exp({ categoryId: 1, amount: 20 }),
      exp({ categoryId: 2, amount: 50 }),
      exp({ categoryId: 3, amount: 999, type: 'income' }),
    ];
    expect(categoryTotals(expenses, categories)).toEqual([
      { category: '购物', total: 50 },
      { category: '餐饮', total: 20 },
    ]);
  });

  it('budgetVsActual 输出预算与当月实际', () => {
    const budgets: Budget[] = [
      { id: 1, month: '2026-08', categoryId: null, amount: 1000 },
      { id: 2, month: '2026-08', categoryId: 1, amount: 300 },
    ];
    const categories = [cat(1, '餐饮', 'expense')];
    const expenses = [
      exp({ categoryId: 1, amount: 80, date: '2026-08-03' }),
      exp({ categoryId: 2, amount: 50, date: '2026-08-03' }),
      exp({ categoryId: 1, amount: 80, date: '2026-09-03' }),
    ];
    expect(budgetVsActual(budgets, expenses, categories, '2026-08')).toEqual([
      { category: '总预算', budget: 1000, actual: 130 },
      { category: '餐饮', budget: 300, actual: 80 },
    ]);
  });
});
