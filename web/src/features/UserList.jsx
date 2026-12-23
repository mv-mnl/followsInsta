import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, EmptyState, Icon, TextField } from '../components/ui';
import { toTxt } from '../lib/report.js';
import { ProfileOpener, profileUrl } from './ProfileOpener.jsx';

export function UserList({ title, description, fileName, users, emptyTitle, emptyText, opened, onOpened, onReset, onGoToTabs }) {
  const [query, setQuery] = useState('');
  const [opening, setOpening] = useState(false);
  const [copied, setCopied] = useState(null); // null | 'ok' | 'error'

  // En móvil el buscador queda fijo arriba; al pasar de la cabecera se ofrece volver a las pestañas.
  const headRef = useRef(null);
  const resultsRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // El margen inferior cuenta como visible todo lo que está por debajo: así solo deja de verse al pasar por
    // encima, y se detecta aunque se salte de golpe hasta abajo.
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), { rootMargin: '0px 0px 100000px 0px' });
    observer.observe(headRef.current);
    return () => observer.disconnect();
  }, []);

  function search(value) {
    setQuery(value);
    // Con la lista ya desplazada, los resultados quedarían por encima de la pantalla.
    if (scrolled) resultsRef.current?.scrollIntoView();
  }

  useEffect(() => {
    setQuery('');
    setCopied(null);
    setOpening(false);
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
      <header className="list__head" ref={headRef}>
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
            <div className="list__search">
              <TextField
                label={`Buscar en ${title.toLowerCase()}`}
                hideLabel
                type="search"
                placeholder="Buscar usuario"
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              {scrolled && (
                <Button icon="up" className="list__top" onClick={onGoToTabs}>
                  Listas
                </Button>
              )}
            </div>
            <div className="list__actions">
              <Button icon="external" aria-expanded={opening} onClick={() => setOpening((o) => !o)}>
                Abrir perfiles
              </Button>
              <Button icon={copied === 'ok' ? 'check' : 'copy'} onClick={copy}>
                {copied === 'ok' ? 'Copiada' : 'Copiar'}
              </Button>
              <Button icon="download" onClick={download}>
                Descargar
              </Button>
            </div>
          </div>
          <p className="visually-hidden" role="status">
            {copied === 'ok' && 'Lista copiada al portapapeles.'}
          </p>
          {copied === 'error' && (
            <Alert tone="error" title="No se pudo copiar la lista">
              Tu navegador bloqueó el portapapeles. Usa Descargar para guardarla en un .txt.
            </Alert>
          )}

          {opening && <ProfileOpener users={users} opened={opened} onOpened={onOpened} onReset={onReset} onClose={() => setOpening(false)} />}

          <div ref={resultsRef} className="list__results">
            {filtered.length === 0 ? (
              <EmptyState title={`Ningún usuario contiene «${query}»`}>Revisa cómo lo escribiste o borra la búsqueda.</EmptyState>
            ) : (
              <ul className="user-list">
                {filtered.map((u) => (
                  <li key={u}>
                    <a
                      href={profileUrl(u)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`user-list__link${opened.has(u) ? ' is-opened' : ''}`}
                      onClick={() => onOpened([u])}
                    >
                      <span className="user-list__at" aria-hidden="true">
                        @
                      </span>
                      {u}
                      {opened.has(u) && <Icon name="check" className="user-list__check" />}
                      <span className="visually-hidden">
                        {opened.has(u) ? ' (ya abierto; abre su perfil en una pestaña nueva)' : ' (abre su perfil en una pestaña nueva)'}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

