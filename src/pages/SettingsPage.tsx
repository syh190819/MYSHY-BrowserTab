import { useEffect, useState } from 'react';
import type { Expense, ExpenseCategory, SearchEngine, ThemeMode, WorkbenchSettings } from '../types';
import { loadSettings, saveSettings, addEngine, removeEngine } from '../db/settings';
import { getAll, clearStore } from '../db/db';
import { downloadBackup, readBackupFile, restoreBackup } from '../utils/backup';
import { expensesToCsv } from '../utils/csv';
import { todayStr } from '../utils/helpers';
import { STORES } from '../db/stores';
import { applyTheme } from '../theme';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

export default function SettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState<WorkbenchSettings | null>(null);
  const [engineName, setEngineName] = useState('');
  const [engineUrl, setEngineUrl] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState('');
  const [remind, setRemind] = useState(true);
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    void loadSettings().then((s) => {
      setSettings(s);
      setHeight(String(s.heightCm));
      setGoal(s.goalWeightKg ? String(s.goalWeightKg) : '');
      setRemind(s.weightRemindEnabled);
    });
  }, []);

  if (!settings) return null;

  const persist = async (next: WorkbenchSettings) => {
    setSettings(next);
    await saveSettings(next);
  };

  const saveBasics = async () => {
    await persist({
      ...settings,
      heightCm: height ? Number(height) : 170,
      goalWeightKg: goal ? Number(goal) : 0,
      weightRemindEnabled: remind,
    });
    toast.show('已保存', 'success');
  };

  const changeAppearance = async (next: WorkbenchSettings) => {
    await persist(next);
    applyTheme(next);
  };

  const addCustomEngine = async () => {
    if (!engineName.trim() || !engineUrl.includes('{q}')) {
      toast.show('请填写名称，且网址需包含 {q} 占位符', 'error');
      return;
    }
    await persist({
      ...settings,
      engines: addEngine(settings.engines, {
        id: `custom-${Date.now()}`,
        name: engineName.trim(),
        url: engineUrl.trim(),
      }),
    });
    setEngineName('');
    setEngineUrl('');
  };

  const deleteEngine = async (engine: SearchEngine) => {
    if (settings.engines.length <= 1) {
      toast.show('至少保留一个搜索引擎', 'error');
      return;
    }
    const next = removeEngine(settings.engines, engine.id);
    await persist({
      ...settings,
      engines: next,
      defaultEngine: settings.defaultEngine === engine.id ? next[0].id : settings.defaultEngine,
    });
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = await readBackupFile(file);
      await restoreBackup(data);
      toast.show('恢复成功，页面即将刷新', 'success');
      location.reload();
    } catch (err) {
      toast.show(`恢复失败：${err instanceof Error ? err.message : '文件格式不正确'}`, 'error');
    }
  };

  const downloadExpensesCsv = async () => {
    const expenses = await getAll<Expense>('expenses');
    const categories = await getAll<ExpenseCategory>('expense_categories');
    const csv = expensesToCsv(expenses, categories);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `browser-workbench-expenses-${todayStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAll = async () => {
    for (const store of STORES) {
      await clearStore(store);
    }
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      await chrome.storage.local.remove('workbenchSettings');
    }
    localStorage.removeItem('workbenchSettings');
    setShowReset(false);
    location.reload();
  };

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">设置</h2>
      </div>

      <div className="card">
        <div className="card-title">搜索</div>
        <div className="field">
          <label>默认搜索引擎</label>
          <select
            className="select"
            value={settings.defaultEngine}
            onChange={(e) => void persist({ ...settings, defaultEngine: e.target.value })}
          >
            {settings.engines.map((en) => (
              <option key={en.id} value={en.id}>
                {en.name}
              </option>
            ))}
          </select>
        </div>
        <div className="card-title" style={{ marginTop: 12 }}>
          自定义引擎
        </div>
        <div className="row">
          <input
            className="input"
            style={{ flex: 1 }}
            value={engineName}
            onChange={(e) => setEngineName(e.target.value)}
            placeholder="名称，例如：B站站内"
          />
          <input
            className="input"
            style={{ flex: 2 }}
            value={engineUrl}
            onChange={(e) => setEngineUrl(e.target.value)}
            placeholder="搜索网址，用 {q} 代替关键词"
          />
          <button className="btn small" onClick={() => void addCustomEngine()}>
            添加
          </button>
        </div>
        <div style={{ marginTop: 8 }}>
          {settings.engines.map((en) => (
            <div key={en.id} className="list-item">
              <span style={{ flex: 1 }}>
                {en.name}
                {en.id === settings.defaultEngine ? <span className="badge" style={{ marginLeft: 8 }}>默认</span> : null}
              </span>
              <button className="btn small danger" onClick={() => void deleteEngine(en)}>
                删除
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">外观</div>
        <div className="field">
          <label>主题</label>
          <select
            className="select"
            value={settings.theme}
            onChange={(e) => void changeAppearance({ ...settings, theme: e.target.value as ThemeMode })}
          >
            <option value="light">浅色（默认）</option>
            <option value="dark">深色</option>
            <option value="system">跟随系统</option>
          </select>
        </div>
        <div className="field">
          <label>背景类型</label>
          <select
            className="select"
            value={settings.bgType}
            onChange={(e) =>
              void changeAppearance({
                ...settings,
                bgType: e.target.value as WorkbenchSettings['bgType'],
              })
            }
          >
            <option value="solid">纯色</option>
            <option value="gradient">渐变色</option>
            <option value="image">图片 URL</option>
          </select>
        </div>
        <div className="field">
          <label>背景值</label>
          <input
            className="input"
            value={settings.bgValue}
            onChange={(e) => void changeAppearance({ ...settings, bgValue: e.target.value })}
            placeholder={
              settings.bgType === 'image'
                ? '图片 URL，例如 https://example.com/bg.jpg'
                : settings.bgType === 'gradient'
                  ? '渐变色，例如 linear-gradient(135deg, #f5f5f7, #e8e8ed)'
                  : '颜色值，例如 #f5f5f7（留空则跟随主题）'
            }
          />
        </div>
        <div className="muted">背景为纯色/渐变时填颜色或 CSS 渐变；为图片时填图片 URL（外网图片需可访问）。</div>
      </div>

      <div className="card">
        <div className="card-title">体重相关</div>
        <div className="row">
          <div className="field" style={{ flex: 1 }}>
            <label>身高（cm）</label>
            <input className="input" type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>目标体重（kg，0 为不设）</label>
            <input className="input" type="number" step="0.1" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </div>
        </div>
        <label className="row" style={{ marginBottom: 10 }}>
          <input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} />
          首页提醒：当天未记录体重时提示
        </label>
        <button className="btn small" onClick={() => void saveBasics()}>
          保存
        </button>
      </div>

      <div className="card">
        <div className="card-title">数据备份</div>
        <div className="row">
          <button className="btn small" onClick={() => void downloadBackup()}>
            导出备份
          </button>
          <label className="btn small secondary" style={{ cursor: 'pointer' }}>
            导入备份
            <input
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={(e) => void onImport(e.target.files?.[0])}
            />
          </label>
          <button className="btn small secondary" onClick={() => void downloadExpensesCsv()}>
            导出记账 CSV
          </button>
        </div>
        <div className="muted" style={{ marginTop: 8 }}>
          备份为 JSON 文件，包含全部数据；导入会覆盖当前数据。CSV 为全部记账记录（Excel 可直接打开）。
        </div>
      </div>

      <div className="card">
        <div className="card-title">危险操作</div>
        <button className="btn small danger" onClick={() => setShowReset(true)}>
          清空全部数据
        </button>
      </div>

      <ConfirmDialog
        open={showReset}
        title="确认清空？"
        message="将删除本地全部数据且无法恢复，确定继续？"
        onCancel={() => setShowReset(false)}
        onConfirm={() => void resetAll()}
      />
    </div>
  );
}
