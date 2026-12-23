import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, EmptyState, TextField } from '../components/ui';
import { toTxt } from '../lib/report.js';

export function UserList({ title, description, fileName, users, emptyTitle, emptyText }) {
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

  return (
    <div className="list">
      <header className="list__head">
        <h2 className="list__title">
          {title} <span className="list__count">{users.length}</span>
        </h2>
        <p className="list__description">{description}</p>
      </header>

      {users.length === 0 ? (
        <EmptyState title={emptyTitle}>{emptyText}</EmptyState>
      ) : (
        <>
          <div className="list__toolbar">
            <TextField
              label={`Buscar en ${title.toLowerCase()}`}
              hideLabel
              type="search"
              placeholder="Buscar usuario"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="list__actions">
              <Button icon={copied === 'ok' ? 'check' : 'copy'} onClick={copy}>
                {copied === 'ok' ? 'Lista copiada' : 'Copiar lista'}
              </Button>
              <Button icon="download" onClick={download}>
                Descargar .txt
              </Button>
            </div>
          </div>
          <p className="visually-hidden" role="status">
            {copied === 'ok' && 'Lista copiada al portapapeles.'}
          </p>
          {copied === 'error' && (
            <Alert tone="error" title="No se pudo copiar la lista">
              Tu navegador bloqueó el portapapeles. Usa Descargar .txt.
            </Alert>
          )}

          {filtered.length === 0 ? (
            <EmptyState title={`Ningún usuario contiene «${query}»`}>Revisa cómo lo escribiste o borra la búsqueda.</EmptyState>
          ) : (
            <ul className="user-list">
              {filtered.map((u) => (
                <li key={u}>
                  <a href={`https://www.instagram.com/${u}/`} target="_blank" rel="noopener noreferrer" className="user-list__link">
                    <span className="user-list__at" aria-hidden="true">
                      @
                    </span>
                    {u}
                    <span className="visually-hidden"> (abre su perfil en una pestaña nueva)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

