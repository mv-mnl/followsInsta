import { useEffect, useState } from 'react';
import { UploadScreen } from './features/UploadScreen.jsx';
import { ResultsScreen } from './features/ResultsScreen.jsx';
import { GuideScreen } from './features/GuideScreen.jsx';
import { LegalScreen } from './features/LegalScreen.jsx';
import { DOCUMENTS, FOOTER_LINKS } from './legal/documents.jsx';
import { Link, useLocation } from './lib/router.jsx';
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
  const [showGuide, setShowGuide] = useState(false);
  const { path, hash } = useLocation();
  const doc = DOCUMENTS[path];

  // Cada cambio de pantalla empieza arriba (salvo enlaces a una sección: los resuelve LegalScreen).
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [result, showGuide, path, hash]);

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
        key: Date.now(),
        exportedAt,
        previousDate: previous ? entryDate(previous) : null,
        warnings,
        saveFailed,
      });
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
      key: entry.id,
      exportedAt: entryDate(entry),
      previousDate: previous ? entryDate(previous) : null,
      warnings: [],
      saveFailed: false,
    });
  }

  return (
    <main className="page">
      {doc ? (
        <LegalScreen key={path} doc={doc} hash={hash} history={history} onClearHistory={() => setHistory(clearHistory())} />
      ) : result ? (
        <ResultsScreen key={result.key} result={result} onBack={() => setResult(null)} />
      ) : showGuide ? (
        <GuideScreen onBack={() => setShowGuide(false)} />
      ) : (
        <UploadScreen
          loading={loading}
          error={error}
          remember={remember}
          onRememberChange={setRemember}
          onFile={handleFile}
          history={history}
          onOpenEntry={openEntry}
          onClearHistory={() => setHistory(clearHistory())}
          onOpenGuide={() => setShowGuide(true)}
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
