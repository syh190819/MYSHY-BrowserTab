import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import type { WeightRecord, WorkbenchSettings } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { loadSettings, saveSettings } from '../db/settings';
import { todayStr, bmi } from '../utils/helpers';
import EmptyState from '../components/EmptyState';
import { chartColors, useResolvedTheme } from '../hooks/useResolvedTheme';

export default function WeightPage() {
  const theme = useResolvedTheme();
  const c = chartColors(theme);
  const [records, setRecords] = useState<WeightRecord[]>([]);
  const [settings, setSettings] = useState<WorkbenchSettings | null>(null);
  const [date, setDate] = useState(todayStr());
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [goal, setGoal] = useState('');
  const [height, setHeight] = useState('');
  const [remind, setRemind] = useState(true);

  const load = async () => {
    const all = await getAll<WeightRecord>('weight_records');
    setRecords([...all].sort((a, b) => (a.date < b.date ? -1 : 1)));
    const s = await loadSettings();
    setSettings(s);
    setGoal(s.goalWeightKg ? String(s.goalWeightKg) : '');
    setHeight(String(s.heightCm));
    setRemind(s.weightRemindEnabled);
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    const value = Number(weight);
    if (!weight || !Number.isFinite(value) || value <= 0) {
      window.alert('请输入有效体重');
      return;
    }
    const exists = records.find((r) => r.date === date);
    if (exists) {
      await putRecord<WeightRecord>('weight_records', { ...exists, weightKg: value, note: note.trim() });
    } else {
      await putRecord<WeightRecord>('weight_records', { date, weightKg: value, note: note.trim() });
    }
    setWeight('');
    setNote('');
    await load();
  };

  const saveSettingsRow = async () => {
    if (!settings) return;
    const next: WorkbenchSettings = {
      ...settings,
      goalWeightKg: goal ? Number(goal) : 0,
      heightCm: height ? Number(height) : 170,
      weightRemindEnabled: remind,
    };
    await saveSettings(next);
    setSettings(next);
    window.alert('已保存');
  };

  const remove = async (r: WeightRecord) => {
    await deleteRecord('weight_records', r.id!);
    await load();
  };

  const latest = records[records.length - 1];
  const todayRecorded = records.some((r) => r.date === todayStr());
  const chartData = records.map((r) => ({ date: r.date.slice(5), kg: r.weightKg }));
  const goalKg = settings?.goalWeightKg ?? 0;

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">体重管理</h2>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 2fr' }}>
        <div className="card">
          <div className="card-title">记录体重</div>
          <div className="field">
            <label>日期</label>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label>体重（kg）</label>
            <input
              className="input"
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="例如 65.5"
            />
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
          <div className="card-title">目标与提醒</div>
          <div className="field">
            <label>目标体重（kg，0 表示不设）</label>
            <input className="input" type="number" step="0.1" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </div>
          <div className="field">
            <label>身高（cm，用于 BMI）</label>
            <input className="input" type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
          </div>
          <label className="row" style={{ marginBottom: 10 }}>
            <input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} />
            首页提醒：当天未记录时提示
          </label>
          <button className="btn small" onClick={() => void saveSettingsRow()}>
            保存设置
          </button>
          <div className="muted" style={{ marginTop: 10 }}>
            {latest
              ? `最新：${latest.weightKg.toFixed(1)} kg（${latest.date}）`
              : '还没有记录'}
          </div>
          {latest && settings && settings.heightCm > 0 && (
            <div className="muted">BMI：{bmi(latest.weightKg, settings.heightCm).toFixed(1)}</div>
          )}
          {remind && !todayRecorded && (
            <div className="danger-text" style={{ marginTop: 8 }}>
              今天还没记录体重
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-title">体重趋势</div>
          {chartData.length < 2 ? (
            <EmptyState text="记录两次以上即可查看趋势" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} width={50} />
                <Tooltip />
                {goalKg > 0 && (
                  <ReferenceLine y={goalKg} stroke={c.lineAlt} strokeDasharray="4 4" label="目标" />
                )}
                <Line type="monotone" dataKey="kg" stroke={c.line} strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">历史记录</div>
        {records.length === 0 ? (
          <EmptyState text="还没有体重记录" />
        ) : (
          [...records].reverse().map((r) => (
            <div key={r.id} className="list-item">
              <span style={{ flex: 1 }}>
                {r.date} · {r.weightKg.toFixed(1)} kg
                {r.note ? ` · ${r.note}` : ''}
              </span>
              <button className="btn small danger" onClick={() => void remove(r)}>
                删除
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
