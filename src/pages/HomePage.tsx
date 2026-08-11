import { useEffect, useState } from 'react';
import type {
  Expense,
  Ingredient,
  Note,
  PageId,
  PainEntry,
  ShoppingItem,
  Todo,
  WeightRecord,
  WorkbenchSettings,
} from '../types';
import SearchBar from '../components/SearchBar';
import LinksSection from '../components/LinksSection';
import FAB from '../components/FAB';
import { loadSettings } from '../db/settings';
import { getAll } from '../db/db';
import { sortNotes, sortTodos } from '../utils/sorters';
import { todayStr, monthStr, formatMoney, bmi } from '../utils/helpers';
import { summarizeMonth } from '../utils/stats';

interface Props {
  onNavigate: (page: PageId) => void;
}

export default function HomePage({ onNavigate }: Props) {
  const [settings, setSettings] = useState<WorkbenchSettings | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [weights, setWeights] = useState<WeightRecord[]>([]);
  const [painEntries, setPainEntries] = useState<PainEntry[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);

  useEffect(() => {
    void loadSettings().then(setSettings);
    void getAll<Todo>('todos').then((all) => setTodos(sortTodos(all)));
    void getAll<Note>('notes').then((all) => setNotes(sortNotes(all).slice(0, 4)));
    void getAll<Expense>('expenses').then(setExpenses);
    void getAll<WeightRecord>('weight_records').then(setWeights);
    void getAll<PainEntry>('pain_entries').then(setPainEntries);
    void getAll<Ingredient>('ingredients').then(setIngredients);
    void getAll<ShoppingItem>('shopping_items').then(setShoppingItems);
  }, []);

  if (!settings) return null;

  const openTodos = todos.filter((t) => !t.done);
  const todayDue = openTodos.filter((t) => t.dueDate === todayStr()).length;
  const month = monthStr();
  const summary = summarizeMonth(expenses.filter((e) => !e.deletedAt), month);
  const latestWeight = weights.length
    ? weights.reduce((max, r) => (r.date > max.date ? r : max))
    : null;
  const todayWeightRecorded = weights.some((r) => r.date === todayStr());
  const recentPain = [...painEntries].sort((a, b) => (a.time < b.time ? 1 : -1)).slice(0, 3);
  const expiredCount = ingredients.filter((i) => i.expiryDate && i.expiryDate <= todayStr() && i.quantity > 0).length;
  const lowStockCount = ingredients.filter((i) => i.quantity === 0).length;
  const pendingShopping = shoppingItems.filter((i) => !i.done);

  return (
    <div>
      <SearchBar engines={settings.engines} defaultEngine={settings.defaultEngine} />
      <LinksSection />
      <div className="grid">
        <div className="card">
          <div className="card-title">本月收支</div>
          <div className="row">
            <div>
              <div className="muted">收入</div>
              <div className="success-text" style={{ fontSize: 20, fontWeight: 700 }}>
                {formatMoney(summary.income)}
              </div>
            </div>
            <div>
              <div className="muted">支出</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{formatMoney(summary.expense)}</div>
            </div>
          </div>
          <button className="btn small secondary" onClick={() => onNavigate('accounting')}>
            去记账
          </button>
        </div>
        <div className="card">
          <div className="card-title">待办</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{openTodos.length} 项未完成</div>
          <div className="danger-text" style={{ fontSize: 12, margin: '4px 0 8px' }}>
            今天到期 {todayDue} 项
          </div>
          {openTodos.slice(0, 3).map((t) => (
            <div key={t.id} className="list-item">
              {t.title}
            </div>
          ))}
          <button className="btn small secondary" onClick={() => onNavigate('todos')}>
            去处理
          </button>
        </div>
        <div className="card">
          <div className="card-title">最近便签</div>
          {notes.length === 0 ? (
            <div className="muted">暂无便签</div>
          ) : (
            notes.map((n) => (
              <div
                key={n.id}
                className="list-item"
                style={{ background: n.color, borderRadius: 6, padding: '6px 10px' }}
              >
                {n.text}
              </div>
            ))
          )}
          <button className="btn small secondary" onClick={() => onNavigate('notes')}>
            查看全部
          </button>
        </div>
        <div className="card">
          <div className="card-title">体重</div>
          {latestWeight ? (
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              {latestWeight.weightKg.toFixed(1)} kg
              <span className="muted"> · {latestWeight.date}</span>
            </div>
          ) : (
            <div className="muted">暂无记录</div>
          )}
          {settings.heightCm > 0 && latestWeight && (
            <div className="muted">BMI：{bmi(latestWeight.weightKg, settings.heightCm).toFixed(1)}</div>
          )}
          {settings.weightRemindEnabled && !todayWeightRecorded && (
            <div className="danger-text">今天还没记录体重</div>
          )}
          <button className="btn small secondary" onClick={() => onNavigate('weight')}>
            去记录
          </button>
        </div>
        <div className="card">
          <div className="card-title">最近疼痛</div>
          {recentPain.length === 0 ? (
            <div className="muted">暂无记录</div>
          ) : (
            recentPain.map((p) => (
              <div key={p.id} className="list-item">
                <span style={{ flex: 1 }}>{p.part}</span>
                <span className={p.level >= 6 ? 'badge danger' : 'badge'}>{p.level}/10</span>
              </div>
            ))
          )}
          <button className="btn small secondary" onClick={() => onNavigate('pain')}>
            去记录
          </button>
        </div>
        <div className="card">
          <div className="card-title">食材提醒</div>
          <div className="row">
            <span className={expiredCount > 0 ? 'badge danger' : 'badge'}>过期 {expiredCount}</span>
            <span className={lowStockCount > 0 ? 'badge danger' : 'badge'}>缺货 {lowStockCount}</span>
          </div>
          <button className="btn small secondary" onClick={() => onNavigate('ingredients')}>
            去查看
          </button>
        </div>
        <div className="card">
          <div className="card-title">采购清单</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{pendingShopping.length} 项待购买</div>
          {pendingShopping.slice(0, 3).map((s) => (
            <div key={s.id} className="list-item">
              {s.name}
            </div>
          ))}
          <button className="btn small secondary" onClick={() => onNavigate('shopping')}>
            去采购
          </button>
        </div>
      </div>
      <FAB onNavigate={onNavigate} />
    </div>
  );
}
