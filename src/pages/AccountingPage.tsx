import { useCallback, useEffect, useState } from 'react';
import type { Budget, Expense, ExpenseCategory } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { monthStr, formatMoney } from '../utils/helpers';
import { summarizeMonth } from '../utils/stats';
import ExpenseForm from '../components/accounting/ExpenseForm';
import HistoryPanel from '../components/accounting/HistoryPanel';
import CategoryManager from '../components/accounting/CategoryManager';
import BudgetManager from '../components/accounting/BudgetManager';
import StatsSection from '../components/accounting/StatsSection';

export default function AccountingPage() {
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [month, setMonth] = useState(monthStr());
  const [showCategories, setShowCategories] = useState(false);
  const [showBudgets, setShowBudgets] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  const load = useCallback(async () => {
    setCategories(await getAll<ExpenseCategory>('expense_categories'));
    setExpenses(await getAll<Expense>('expenses'));
    setBudgets(await getAll<Budget>('budgets'));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveExpense = async (data: {
    type: 'income' | 'expense';
    amount: number;
    categoryId: number;
    date: string;
    note: string;
  }) => {
    if (editing) {
      await putRecord<Expense>('expenses', { ...editing, ...data });
    } else {
      await putRecord<Expense>('expenses', {
        ...data,
        createdAt: new Date().toISOString(),
        deletedAt: null,
      });
    }
    setEditing(null);
    await load();
  };

  const deleteExpense = async (e: Expense) => {
    await putRecord<Expense>('expenses', { ...e, deletedAt: new Date().toISOString() });
    await load();
  };

  const addCategory = async (name: string, type: 'income' | 'expense') => {
    const maxSort = categories
      .filter((c) => c.type === type)
      .reduce((m, c) => Math.max(m, c.sort), -1);
    await putRecord<ExpenseCategory>('expense_categories', { name, type, sort: maxSort + 1, deletedAt: null });
    await load();
  };

  const renameCategory = async (c: ExpenseCategory, name: string) => {
    await putRecord<ExpenseCategory>('expense_categories', { ...c, name });
    await load();
  };

  const deleteCategory = async (c: ExpenseCategory) => {
    await putRecord<ExpenseCategory>('expense_categories', { ...c, deletedAt: new Date().toISOString() });
    await load();
  };

  const saveBudget = async (b: Omit<Budget, 'id'>) => {
    await putRecord<Budget>('budgets', b);
    await load();
  };

  const deleteBudget = async (id: number) => {
    await deleteRecord('budgets', id);
    await load();
  };

  const monthExpenses = expenses.filter((e) => e.date.startsWith(month) && !e.deletedAt);
  const summary = summarizeMonth(monthExpenses, month);
  const totalBudget = budgets.find((b) => b.month === month && b.categoryId === null)?.amount ?? 0;
  const budgetPercent = totalBudget > 0 ? Math.min(100, Math.round((summary.expense / totalBudget) * 100)) : 0;

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>记账</h2>
        <div className="row">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="input"
            style={{ width: 150 }}
          />
          <button className="btn small secondary" onClick={() => setShowCategories(true)}>
            分类管理
          </button>
          <button className="btn small secondary" onClick={() => setShowBudgets(true)}>
            预算设置
          </button>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 12 }}>
        <div className="card">
          <div className="card-title">本月收入</div>
          <div className="success-text" style={{ fontSize: 24, fontWeight: 700 }}>
            {formatMoney(summary.income)}
          </div>
        </div>
        <div className="card">
          <div className="card-title">本月支出</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{formatMoney(summary.expense)}</div>
        </div>
        <div className="card">
          <div className="card-title">预算使用</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{budgetPercent}%</div>
          <div className="muted">预算 {formatMoney(totalBudget)}</div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <ExpenseForm
          categories={categories}
          initial={editing}
          onSave={saveExpense}
          onCancelEdit={() => setEditing(null)}
        />
        <div className="card">
          <div className="card-title">本月明细</div>
          <HistoryPanel
            expenses={monthExpenses}
            categories={categories}
            onEdit={setEditing}
            onDelete={(e) => void deleteExpense(e)}
          />
        </div>
      </div>

      <StatsSection expenses={monthExpenses} categories={categories} budgets={budgets} month={month} />

      <CategoryManager
        open={showCategories}
        categories={categories}
        onAdd={addCategory}
        onRename={renameCategory}
        onDelete={deleteCategory}
        onClose={() => setShowCategories(false)}
      />
      <BudgetManager
        open={showBudgets}
        budgets={budgets}
        categories={categories}
        month={month}
        onSave={saveBudget}
        onDelete={deleteBudget}
        onClose={() => setShowBudgets(false)}
      />
    </div>
  );
}
