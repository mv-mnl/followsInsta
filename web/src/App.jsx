import { useEffect, useState } from 'react';
import { UploadScreen } from './features/UploadScreen.jsx';
import { ResultsScreen } from './features/ResultsScreen.jsx';
import { GuideScreen } from './features/GuideScreen.jsx';
import { LegalScreen } from './features/LegalScreen.jsx';
import { DOCUMENTS, FOOTER_LINKS } from './legal/documents.jsx';
import { Link, goBack, navigate, useLocation } from './lib/router.jsx';
import { ReportError } from './lib/parser.js';
import { collectLists, deriveReport } from './lib/report.js';
import { readExportZip } from './lib/zip.js';
import { addEntry, clearHistory, entryDate, loadHistory } from './lib/history.js';

export default function App() {
  const [history, setHistory] = useState(loadHistory);
  // Desmarcada: guardar el historial requiere que el usuario lo pida (consentimiento, ver /privacidad).
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const { path, hash, screen } = useLocation();
  const doc = DOCUMENTS[path];

  // Cada cambio de pantalla empieza arriba (salvo enlaces a una sección: los resuelve LegalScreen).
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [result?.key, screen, path, hash]);

  async function handleFile(file) {
    setLoading(true);
    setError(null);
    try {
      const { lists, warnings, exportedAt } = collectLists(await readExportZip(file));
      const previous = history.entries[0] ?? null;
      let saveFailed = false;
      if (remember) {
        const next = addEntry(lists, exportedAt);
        if (next) setHistory(next);
        else saveFailed = true;
      }
      setResult({
        report: deriveReport(lists, previous?.lists),
        lists,
        saved: remember && !saveFailed,
        key: Date.now(),
        exportedAt,
        previousDate: previous ? entryDate(previous) : null,
        warnings,
        saveFailed,
      });
      navigate('/', 'result');
    } catch (e) {
      if (e instanceof ReportError) {
        setError(e.message);
      } else {
        console.error(e);
        setError('Ocurrió un error inesperado al leer el archivo.');
      }
    } finally {
      setLoading(false);
    }
  }

  function openEntry(index) {
    const entry = history.entries[index];
    const previous = history.entries[index + 1] ?? null;
    setResult({
      report: deriveReport(entry.lists, previous?.lists),
      lists: entry.lists,
      saved: true,
      key: entry.id,
      exportedAt: entryDate(entry),
      previousDate: previous ? entryDate(previous) : null,
      warnings: [],
      saveFailed: false,
    });
    navigate('/', 'result');
  }

  // Guardar desde los resultados: pulsar el botón es el consentimiento, igual que marcar la casilla.
  function saveResult() {
    const next = addEntry(result.lists, result.exportedAt);
    if (next) setHistory(next);
    setResult({ ...result, saved: Boolean(next), saveFailed: !next });
  }

  function handleClearHistory() {
    setHistory(clearHistory());
    setResult((r) => r && { ...r, saved: false });
  }

  return (
    <main className="page">
      {doc ? (
        <LegalScreen key={path} doc={doc} hash={hash} history={history} onClearHistory={handleClearHistory} />
      ) : screen === 'result' && result ? (
        <ResultsScreen key={result.key} result={result} onSave={saveResult} onBack={goBack} />
      ) : screen === 'guide' ? (
        <GuideScreen onBack={goBack} />
      ) : (
        <UploadScreen
          loading={loading}
          error={error}
          remember={remember}
          onRememberChange={setRemember}
          onFile={handleFile}
          history={history}
          onOpenEntry={openEntry}
          onClearHistory={handleClearHistory}
          onOpenGuide={() => navigate('/', 'guide')}
        />
      )}
      <footer className="footer">
        <nav aria-label="Información legal">
          <ul className="footer__links">
            {FOOTER_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} aria-current={path + hash === link.to ? 'page' : undefined}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>Herramienta independiente, sin relación con Instagram ni Meta.</p>
      </footer>
    </main>
  );
}
