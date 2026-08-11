import { useState } from 'react';
import type { PageId } from '../types';

interface Props {
  onNavigate: (page: PageId) => void;
}

const ACTIONS: Array<{ label: string; page: PageId }> = [
  { label: '记收入', page: 'accounting' },
  { label: '记支出', page: 'accounting' },
  { label: '新建便签', page: 'notes' },
  { label: '新建待办', page: 'todos' },
  { label: '添加网站', page: 'home' },
];

export default function FAB({ onNavigate }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && (
        <div className="fab-menu">
          {ACTIONS.map((a) => (
            <button key={a.label} onClick={() => { setOpen(false); onNavigate(a.page); }}>
              {a.label}
            </button>
          ))}
        </div>
      )}
      <button className="fab" onClick={() => setOpen(!open)}>
        {open ? '×' : '+'}
      </button>
    </>
  );
}
