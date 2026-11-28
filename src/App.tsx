import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import type { PageId } from './types';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './db/settings';
import { applyTheme, watchSystemTheme } from './theme';
import HomePage from './pages/HomePage';
import AccountingPage from './pages/AccountingPage';
import WeightPage from './pages/WeightPage';
import PainPage from './pages/PainPage';
import IngredientsPage from './pages/IngredientsPage';
import RecipesPage from './pages/RecipesPage';
import ShoppingPage from './pages/ShoppingPage';
import NotesPage from './pages/NotesPage';
import TodosPage from './pages/TodosPage';
import SettingsPage from './pages/SettingsPage';
import ConfirmDialog from './components/ConfirmDialog';
import { useToast } from './components/Toast';

type TabId = Exclude<PageId, 'settings'>;

const NAV: Array<{ id: TabId; label: string }> = [
  { id: 'home', label: '工作台' },
  { id: 'accounting', label: '记账' },
  { id: 'weight', label: '体重' },
  { id: 'pain', label: '疼痛' },
  { id: 'ingredients', label: '食材' },
  { id: 'recipes', label: '菜谱' },
  { id: 'shopping', label: '采购' },
  { id: 'notes', label: '便签' },
  { id: 'todos', label: '待办' },
];

const PANEL_WIDTH = 360;
const PANEL_HEIGHT = 460;

export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<TabId>('home');
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const [askSave, setAskSave] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    void loadSettings().then((s) => {
      applyTheme(s);
      cleanup = watchSystemTheme(s, () => applyTheme(s));
    });
    return () => cleanup?.();
  }, []);

  // 滑块位置跟随选中 tab（含换行与窗口缩放）
  useLayoutEffect(() => {
    const sync = () => {
      const nav = navRef.current;
      if (!nav) return;
      const el = nav.querySelector<HTMLButtonElement>(`[data-tab="${page}"]`);
      if (!el) return;
      const navBox = nav.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      setIndicator({ left: box.left - navBox.left, width: box.width });
    };
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [page]);

  useEffect(() => {
    if (!anchor) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element | null;
      // 浮窗外侧下方的操作按钮组属于浮窗的一部分，不能算“点击外部”
      if (target?.closest?.('.settings-actions')) return;
      const el = panelRef.current;
      if (el && !el.contains(e.target as Node)) setAnchor(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAnchor(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [anchor]);

  const goTab = (next: PageId) => {
    if (next !== 'settings') setPage(next);
  };

  const pages: Record<TabId, ReactElement> = {
    home: <HomePage onNavigate={goTab} />,
    accounting: <AccountingPage />,
    weight: <WeightPage />,
    pain: <PainPage />,
    ingredients: <IngredientsPage />,
    recipes: <RecipesPage />,
    shopping: <ShoppingPage />,
    notes: <NotesPage />,
    todos: <TodosPage />,
  };

  const panelStyle: React.CSSProperties | undefined = anchor
    ? {
        left: Math.max(12, Math.min(anchor.x - PANEL_WIDTH + 20, window.innerWidth - PANEL_WIDTH - 12)),
        top: Math.min(anchor.y + 12, window.innerHeight - PANEL_HEIGHT - 80),
        width: PANEL_WIDTH,
        maxHeight: PANEL_HEIGHT,
      }
    : undefined;

  const resetSettings = async () => {
    await saveSettings(DEFAULT_SETTINGS);
    applyTheme(DEFAULT_SETTINGS);
    setAskReset(false);
    setAnchor(null);
    window.location.reload();
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-brand">MYSHY</span>
      </header>

      <div className="tab-row">
        <nav className="top-nav" ref={navRef}>
          <span
            className="nav-indicator"
            aria-hidden="true"
            style={{ ['--ind-left' as string]: `${indicator.left}px`, width: indicator.width }}
          />
          {NAV.map((item) => (
            <button
              key={item.id}
              data-tab={item.id}
              className={page === item.id ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <button
          className={anchor ? 'gear-btn active' : 'gear-btn'}
          aria-label="设置"
          onClick={(e) => {
            if (anchor) {
              setAnchor(null);
              return;
            }
            const r = e.currentTarget.getBoundingClientRect();
            setAnchor({ x: r.right, y: r.bottom });
          }}
        >
          <span aria-hidden="true">⚙</span>
        </button>
      </div>

      <main>{pages[page]}</main>

      {anchor && panelStyle && (
        <>
          <div className="settings-panel" ref={panelRef} style={panelStyle}>
            <div className="settings-panel-body">
              <SettingsPage />
            </div>
          </div>
          <div
            className="settings-actions"
            style={{
              left: panelStyle.left,
              width: PANEL_WIDTH,
              top: `calc(${panelStyle.top as number}px + ${PANEL_HEIGHT}px + 10px)`,
            }}
          >
            <button className="btn small secondary" onClick={() => setAskReset(true)}>
              重置
            </button>
            <button className="btn small secondary" onClick={() => setAnchor(null)}>
              返回
            </button>
            <button className="btn small" onClick={() => setAskSave(true)}>
              保存
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={askSave}
        title="保存设置？"
        message="将保留当前外观与搜索设置，并关闭设置浮窗。"
        onCancel={() => setAskSave(false)}
        onConfirm={() => {
          setAskSave(false);
          setAnchor(null);
          toast.show('设置已保存', 'success');
        }}
      />
      <ConfirmDialog
        open={askReset}
        title="重置设置？"
        message="将恢复默认外观（浅色）与默认搜索引擎，页面会刷新。"
        onCancel={() => setAskReset(false)}
        onConfirm={() => void resetSettings()}
      />
    </div>
  );
}
