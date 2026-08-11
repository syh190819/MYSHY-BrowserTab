import { useState } from 'react';
import type { FormEvent } from 'react';
import type { SearchEngine } from '../types';
import { buildSearchUrl } from '../utils/helpers';

interface Props {
  engines: SearchEngine[];
  defaultEngine: string;
}

export default function SearchBar({ engines, defaultEngine }: Props) {
  const [engineId, setEngineId] = useState(defaultEngine);
  const [query, setQuery] = useState('');
  const engine = engines.find((e) => e.id === engineId) ?? engines[0];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q || !engine) return;
    window.open(buildSearchUrl(engine.url, q), '_self');
  };

  return (
    <form className="card row" onSubmit={submit}>
      <select
        className="select"
        style={{ width: 110 }}
        value={engine?.id ?? ''}
        onChange={(e) => setEngineId(e.target.value)}
      >
        {engines.map((en) => (
          <option key={en.id} value={en.id}>
            {en.name}
          </option>
        ))}
      </select>
      <input
        className="input"
        style={{ flex: 1 }}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="输入关键词，回车或点搜索"
      />
      <button className="btn" type="submit">
        搜索
      </button>
    </form>
  );
}
