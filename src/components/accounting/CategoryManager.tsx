import { useState } from 'react';
import type { ExpenseCategory } from '../../types';
import Modal from '../Modal';

interface Props {
  open: boolean;
  categories: ExpenseCategory[];
  onAdd: (name: string, type: 'income' | 'expense') => Promise<void>;
  onRename: (c: ExpenseCategory, name: string) => Promise<void>;
  onDelete: (c: ExpenseCategory) => Promise<void>;
  onClose: () => void;
}

export default function CategoryManager({ open, categories, onAdd, onRename, onDelete, onClose }: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [editing, setEditing] = useState<ExpenseCategory | null>(null);
  const [editName, setEditName] = useState('');

  const add = async () => {
    if (!name.trim()) return;
    await onAdd(name.trim(), type);
    setName('');
  };

  const saveEdit = async () => {
    if (editing && editName.trim()) {
      await onRename(editing, editName.trim());
      setEditing(null);
    }
  };

  const list = (t: 'income' | 'expense') => categories.filter((c) => c.type === t && !c.deletedAt);

  const renderRow = (c: ExpenseCategory) => (
    <div key={c.id} className="list-item">
      {editing?.id === c.id ? (
        <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} />
      ) : (
        <span style={{ flex: 1 }}>{c.name}</span>
      )}
      {editing?.id === c.id ? (
        <button className="btn small" onClick={() => void saveEdit()}>
          保存
        </button>
      ) : (
        <button
          className="btn small secondary"
          onClick={() => {
            setEditing(c);
            setEditName(c.name);
          }}
        >
          重命名
        </button>
      )}
      <button className="btn small danger" onClick={() => void onDelete(c)}>
        删除
      </button>
    </div>
  );

  return (
    <Modal open={open} title="分类管理" onClose={onClose}>
      <div className="field">
        <label>新分类名称</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="row" style={{ marginBottom: 10 }}>
        <button
          className={type === 'expense' ? 'btn small' : 'btn small secondary'}
          onClick={() => setType('expense')}
        >
          支出
        </button>
        <button
          className={type === 'income' ? 'btn small' : 'btn small secondary'}
          onClick={() => setType('income')}
        >
          收入
        </button>
      </div>
      <button className="btn small" onClick={() => void add()}>
        添加
      </button>

      <h4 style={{ margin: '16px 0 6px' }}>支出分类</h4>
      {list('expense').map(renderRow)}

      <h4 style={{ margin: '16px 0 6px' }}>收入分类</h4>
      {list('income').map(renderRow)}
    </Modal>
  );
}
