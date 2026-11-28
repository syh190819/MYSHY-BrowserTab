import { useEffect, useState } from 'react';
import type { ShoppingItem } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { restockFromShopping } from '../utils/foodLinkage';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

export default function ShoppingPage() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('份');
  const [confirmItem, setConfirmItem] = useState<ShoppingItem | null>(null);

  const load = async () => {
    const all = await getAll<ShoppingItem>('shopping_items');
    setItems([...all].sort((a, b) => (a.done === b.done ? 0 : a.done ? 1 : -1)));
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    const q = Number(quantity) || 1;
    if (!name.trim()) return;
    await putRecord<ShoppingItem>('shopping_items', {
      name: name.trim(),
      quantity: q,
      unit,
      done: false,
      source: 'manual',
      createdAt: new Date().toISOString(),
    });
    setName('');
    setQuantity('');
    await load();
  };

  const remove = async (item: ShoppingItem) => {
    await deleteRecord('shopping_items', item.id!);
    await load();
  };

  const check = async (item: ShoppingItem) => {
    if (!item.done) {
      setConfirmItem(item);
    } else {
      await putRecord<ShoppingItem>('shopping_items', { ...item, done: false });
      await load();
    }
  };

  const confirmRestock = async () => {
    if (!confirmItem) return;
    await restockFromShopping(confirmItem);
    setConfirmItem(null);
    await load();
  };

  const pending = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">采购清单</h2>
      </div>

      <div className="card">
        <div className="card-title">添加采购项</div>
        <div className="row">
          <input
            className="input"
            style={{ flex: 2 }}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="要买什么"
          />
          <input
            className="input"
            style={{ flex: 1 }}
            type="number"
            min="0"
            step="0.1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="数量"
          />
          <input
            className="input"
            style={{ flex: 1 }}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="单位"
          />
          <button className="btn" onClick={() => void save()}>
            添加
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-title">待购买（{pending.length}）</div>
        {pending.length === 0 ? (
          <EmptyState text="没有待购买项" />
        ) : (
          pending.map((item) => (
            <div key={item.id} className="list-item">
              <input
                type="checkbox"
                checked={false}
                onChange={() => void check(item)}
                style={{ width: 18, height: 18 }}
              />
              <span style={{ flex: 1 }}>
                {item.name}
                <span className="muted">
                  {' '}
                  · {item.quantity} {item.unit} · {item.source === 'recipe' ? '来自菜谱' : item.source === 'low_stock' ? '库存不足' : '手动添加'}
                </span>
              </span>
              <button className="btn small danger" onClick={() => void remove(item)}>
                删除
              </button>
            </div>
          ))
        )}
      </div>

      {done.length > 0 && (
        <div className="card">
          <div className="card-title">已购买（勾掉恢复未买）</div>
          {done.map((item) => (
            <div key={item.id} className="list-item">
              <input
                type="checkbox"
                checked
                onChange={() => void check(item)}
                style={{ width: 18, height: 18 }}
              />
              <span style={{ flex: 1, textDecoration: 'line-through', color: 'var(--muted)' }}>
                {item.name}
              </span>
              <button className="btn small danger" onClick={() => void remove(item)}>
                删除
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmItem !== null}
        title="已购买？"
        message={`确认「${confirmItem?.name}」已买？将自动补回食材库存。`}
        onCancel={() => setConfirmItem(null)}
        onConfirm={() => void confirmRestock()}
      />
    </div>
  );
}
