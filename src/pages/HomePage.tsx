import { useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar';
import LinksSection from '../components/LinksSection';
import { loadSettings } from '../db/settings';
import type { PageId, WorkbenchSettings } from '../types';

interface Props {
  onNavigate: (page: PageId) => void;
}

export default function HomePage({ onNavigate }: Props) {
  const [settings, setSettings] = useState<WorkbenchSettings | null>(null);
  void onNavigate;

  useEffect(() => {
    void loadSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  return (
    <div>
      <SearchBar engines={settings.engines} defaultEngine={settings.defaultEngine} />
      <LinksSection />
      <div className="card">
        <div className="card-title">概览卡片将在后续阶段加入</div>
      </div>
    </div>
  );
}
