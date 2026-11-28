import { useEffect, useState } from 'react';
import type { Ingredient } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { todayStr } from '../utils/helpers';
import { addToShoppingList } from '../utils/foodLinkage';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['蔬菜', '肉蛋', '调料', '主食', '其他'] as const;
const UNITS = ['个', '斤', '克', '千克', '盒', '瓶', '袋', '包'];

export default function IngredientsPage() {
  const [items, setItems] = useState<Ingredient[]>([]);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState(UNITS[0]);
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [expiry, setExpiry] = useState('');

  const load = async () => {
    setItems(await getAll<Ingredient>('ingredients'));
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    const q = Number(quantity);
    if (!name.trim() || !quantity || !Number.isFinite(q) || q < 0) {
      window.alert('请输入食材名称与有效数量');
      return;
    }
    await putRecord<Ingredient>('ingredients', {
      name: name.trim(),
      quantity: q,
      unit,
      category: category as Ingredient['category'],
      expiryDate: expiry || null,
      updatedAt: new Date().toISOString(),
    });
    setName('');
    setQuantity('');
    setExpiry('');
    await load();
  };

  const adjust = async (item: Ingredient, delta: number) => {
    await putRecord<Ingredient>('ingredients', {
      ...item,
      quantity: Math.max(0, item.quantity + delta),
      updatedAt: new Date().toISOString(),
    });
    await load();
  };

  const remove = async (item: Ingredient) => {
    await deleteRecord('ingredients', item.id!);
    await load();
  };

  const addLowStockToShopping = async () => {
    const low = items.filter((i) => i.quantity === 0);
    if (low.length === 0) {
      window.alert('没有缺货食材');
      return;
    }
    await addToShoppingList(low.map((i) => ({ name: i.name, quantity: 1, unit: i.unit })), 'low_stock');
    window.alert(`已将 ${low.length} 种缺货食材加入采购清单`);
  };

  const today = todayStr();
  const daysUntil = (d: string) =>
    Math.ceil((new Date(d).getTime() - new Date(today).getTime()) / 86400000);
  const expired = items.filter((i) => i.expiryDate && i.expiryDate <= today && i.quantity > 0);
  const nearExpiry = items.filter(
    (i) => i.expiryDate && i.expiryDate > today && daysUntil(i.expiryDate) <= 3 && i.quantity > 0,
  );
  const lowStock = items.filter((i) => i.quantity === 0);

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">食材统计</h2>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="card">
          <div className="card-title">添加食材</div>
          <div className="field">
            <label>名称</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：番茄" />
          </div>
          <div className="row">
            <div className="field" style={{ flex: 1 }}>
              <label>数量</label>
              <input className="input" type="number" min="0" step="0.1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>单位</label>
              <select className="select" value={unit} onChange={(e) => setUnit(e.target.value)}>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label>分类</label>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>保质期（可选）</label>
            <input className="input" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
          </div>
          <button className="btn" onClick={() => void save()}>
            添加
          </button>
        </div>

        <div>
          <div className="card">
            <div className="card-title">提醒</div>
            <div className="row">
              <span className="badge danger">已过期 {expired.length}</span>
              <span className="badge danger">临期（3 天内）{nearExpiry.length}</span>
              <span className="badge">缺货 {lowStock.length}</span>
              <button className="btn small secondary" onClick={() => void addLowStockToShopping()}>
                缺货加入采购清单
              </button>
            </div>
            <div className="muted" style={{ marginTop: 8 }}>
              库存 {items.length} 种 · 共 {items.reduce((s, i) => s + i.quantity, 0)} 单位 ·{' '}
              {['蔬菜', '肉蛋', '调料', '主食', '其他']
                .map((c) => `${c} ${items.filter((i) => i.category === c).length}`)
                .join(' / ')}
            </div>
            {expired.length > 0 && (
              <div className="danger-text" style={{ marginTop: 8 }}>
                {expired.map((i) => `${i.name}（${i.expiryDate}）`).join('、')} 已过期
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-title">库存列表</div>
            {items.length === 0 ? (
              <EmptyState text="还没有食材" />
            ) : (
              items.map((i) => (
                <div key={i.id} className="list-item">
                  <span style={{ flex: 1 }}>
                    {i.name}
                    <span className="muted"> · {i.category}</span>
                    {i.expiryDate && (
                      <span className={i.expiryDate <= today ? 'badge danger' : 'badge'} style={{ marginLeft: 6 }}>
                        {i.expiryDate}
                      </span>
                    )}
                  </span>
                  <span style={{ fontWeight: 600 }}>
                    {i.quantity} {i.unit}
                  </span>
                  <button className="btn small secondary" onClick={() => void adjust(i, 1)}>
                    +
                  </button>
                  <button className="btn small secondary" onClick={() => void adjust(i, -1)}>
                    -
                  </button>
                  <button className="btn small danger" onClick={() => void remove(i)}>
                    删除
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
