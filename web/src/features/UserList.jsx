import { useEffect, useMemo, useState } from 'react';
import { Button, EmptyState, TextField } from '../components/ui';
import { toTxt } from '../lib/report.js';

export function UserList({ title, fileName, users, emptyTitle, emptyText }) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(null); // null | 'ok' | 'error'

  useEffect(() => {
    setQuery('');
    setCopied(null);
  }, [fileName]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^@/, '');
    return q ? users.filter((u) => u.includes(q)) : users;
  }, [users, query]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(users.join('\n'));
      setCopied('ok');
    } catch {
      setCopied('error');
    }
  }

  function download() {
    const blob = new Blob([toTxt(title.toUpperCase(), users)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (users.length === 0) return <EmptyState title={emptyTitle}>{emptyText}</EmptyState>;

  return (
    <div className="stack">
      <div className="list-toolbar">
        <TextField
          label={`Buscar en ${title.toLowerCase()}`}
          hideLabel
          type="search"
          placeholder="Buscar usuario…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="row">
          <Button size="sm" onClick={copy}>
            {copied === 'ok' ? 'Copiado ✓' : 'Copiar lista'}
          </Button>
          <Button size="sm" onClick={download}>
            Descargar .txt
          </Button>
        </div>
      </div>
      <p className="visually-hidden" role="status">
        {copied === 'ok' && 'Lista copiada al portapapeles.'}
        {copied === 'error' && 'No se pudo copiar la lista.'}
      </p>
      {copied === 'error' && <p className="error-text small">No se pudo copiar. Usa "Descargar .txt".</p>}

      {filtered.length === 0 ? (
        <EmptyState title="Sin coincidencias">Ningún usuario contiene "{query}".</EmptyState>
      ) : (
        <ol className="user-list">
          {filtered.map((u) => (
            <li key={u}>
              <a href={`https://www.instagram.com/${u}/`} target="_blank" rel="noopener noreferrer" className="user-list__link">
                @{u}
                <span className="visually-hidden"> (abre en una pestaña nueva)</span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
