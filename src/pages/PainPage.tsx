import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { PainEntry } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { clampLevel } from '../utils/helpers';
import EmptyState from '../components/EmptyState';
import { chartColors, useResolvedTheme } from '../hooks/useResolvedTheme';

const PARTS = ['头部', '颈部', '肩部', '背部', '腰部', '手臂', '腿部', '膝盖', '腹部', '其他'];

export default function PainPage() {
  const theme = useResolvedTheme();
  const c = chartColors(theme);
  const [entries, setEntries] = useState<PainEntry[]>([]);
  const [time, setTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [part, setPart] = useState(PARTS[0]);
  const [level, setLevel] = useState(5);
  const [trigger, setTrigger] = useState('');
  const [note, setNote] = useState('');

  const load = async () => {
    const all = await getAll<PainEntry>('pain_entries');
    setEntries([...all].sort((a, b) => (a.time < b.time ? 1 : -1)));
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    await putRecord<PainEntry>('pain_entries', {
      time,
      part,
      level: clampLevel(level),
      trigger: trigger.trim(),
      note: note.trim(),
    });
    setTrigger('');
    setNote('');
    await load();
  };

  const remove = async (e: PainEntry) => {
    await deleteRecord('pain_entries', e.id!);
    await load();
  };

  const trend = [...entries].reverse().slice(0, 30).map((e) => ({
    time: e.time.slice(5, 16),
    level: e.level,
  }));

  const partFreq = new Map<string, number>();
  for (const e of entries) {
    partFreq.set(e.part, (partFreq.get(e.part) ?? 0) + 1);
  }

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">疼痛日记</h2>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="card">
          <div className="card-title">记录疼痛</div>
          <div className="field">
            <label>时间</label>
            <input
              className="input"
              type="datetime-local"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
          <div className="field">
            <label>部位</label>
            <select className="select" value={part} onChange={(e) => setPart(e.target.value)}>
              {PARTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>疼痛程度：{level} / 10</label>
            <input
              type="range"
              min={1}
              max={10}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          <div className="field">
            <label>诱因（可选）</label>
            <input className="input" value={trigger} onChange={(e) => setTrigger(e.target.value)} placeholder="例如：久坐、受凉" />
          </div>
          <div className="field">
            <label>备注</label>
            <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <button className="btn" onClick={() => void save()}>
            保存
          </button>
        </div>

        <div className="card">
          <div className="card-title">最近 30 条疼痛程度变化</div>
          {trend.length < 2 ? (
            <EmptyState text="记录两次以上即可查看变化" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis domain={[1, 10]} tick={{ fontSize: 11 }} width={40} />
                <Tooltip />
                <Line type="monotone" dataKey="level" stroke={c.line} strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <div className="card-title">历史记录</div>
          {entries.length === 0 ? (
            <EmptyState text="还没有疼痛记录" />
          ) : (
            entries.map((e) => (
              <div key={e.id} className="list-item">
                <span style={{ flex: 1 }}>
                  {e.time.replace('T', ' ')} · {e.part} · 程度 {e.level}
                  {e.trigger ? ` · 诱因：${e.trigger}` : ''}
                  {e.note ? ` · ${e.note}` : ''}
                </span>
                <button className="btn small danger" onClick={() => void remove(e)}>
                  删除
                </button>
              </div>
            ))
          )}
        </div>
        <div className="card">
          <div className="card-title">部位出现频次</div>
          {partFreq.size === 0 ? (
            <EmptyState text="暂无数据" />
          ) : (
            [...partFreq.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([p, count]) => (
                <div key={p} className="list-item">
                  <span style={{ flex: 1 }}>{p}</span>
                  <span className="badge">{count} 次</span>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
