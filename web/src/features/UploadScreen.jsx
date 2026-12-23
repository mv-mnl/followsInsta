import { useRef, useState } from 'react';
import { Alert, Button, Card, Checkbox, EmptyState, Spinner } from '../components/ui';

const dateFmt = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });

export function UploadScreen({ loading, error, remember, onRememberChange, onFile, history, onOpenEntry, onClearHistory }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  function pick(files) {
    const file = files?.[0];
    if (file && !loading) onFile(file);
  }

  function onDrop(event) {
    event.preventDefault();
    setDragging(false);
    pick(event.dataTransfer.files);
  }

  return (
    <div className="stack stack--lg">
      <header className="stack">
        <h1 className="page-title">Analizador de seguidores</h1>
        <p className="lead">
          Sube el .zip de "Descargar tu información" de Instagram y descubre quién no te sigue de vuelta, tus fans, tus mutuos y tus
          solicitudes pendientes.
        </p>
      </header>

      <Card className="stack">
        <div
          className={`dropzone${dragging ? ' dropzone--active' : ''}${loading ? ' dropzone--disabled' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            if (!loading) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          {loading ? (
            <p className="dropzone__status" role="status">
              <Spinner /> Analizando tu archivo…
            </p>
          ) : (
            <>
              <p className="dropzone__title">Arrastra aquí tu archivo .zip</p>
              <p className="muted">o</p>
            </>
          )}
          <Button variant="primary" onClick={() => inputRef.current?.click()} disabled={loading}>
            Elegir archivo .zip
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".zip,application/zip"
            className="visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              pick(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {error && <Alert tone="error" title="No se pudo analizar el archivo">{error}</Alert>}

        <Checkbox
          checked={remember}
          disabled={loading}
          onChange={(e) => onRememberChange(e.target.checked)}
          label="Guardar el resultado en este navegador para compararlo con el próximo análisis"
        />

        <p className="privacy">
          🔒 Tu archivo se procesa en tu navegador. No se sube a ningún servidor y el historial queda solo en este dispositivo.
        </p>
      </Card>

      <Card className="stack">
        <details className="howto">
          <summary>¿Cómo consigo el archivo?</summary>
          <ol className="howto__steps">
            <li>En Instagram, ve a Tu actividad → Descargar tu información.</li>
            <li>Elige al menos "Seguidores y seguidos", en formato HTML o JSON.</li>
            <li>Cuando Instagram te avise, descarga el .zip y súbelo aquí sin descomprimirlo.</li>
          </ol>
        </details>
      </Card>

      <Card className="stack" aria-labelledby="history-title">
        <div className="row row--between">
          <h2 id="history-title" className="section-title">
            Análisis anteriores
          </h2>
          {history.entries.length > 0 &&
            (confirmClear ? (
              <div className="row">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                >
                  Sí, borrar todo
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>
                  Cancelar
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="danger" onClick={() => setConfirmClear(true)} disabled={loading}>
                Borrar historial
              </Button>
            ))}
        </div>

        {history.entries.length === 0 ? (
          <EmptyState title="Todavía no hay análisis guardados">Cuando analices un archivo con el guardado activado, aparecerá aquí.</EmptyState>
        ) : (
          <ul className="history">
            {history.entries.map((entry, i) => (
              <li key={entry.id} className="history__item">
                <div>
                  <p className="history__date">{dateFmt.format(new Date(entry.createdAt))}</p>
                  <p className="muted small">
                    {entry.lists.followers.length} seguidores · {entry.lists.following.length} seguidos
                  </p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => onOpenEntry(i)} disabled={loading}>
                  Ver
                </Button>
              </li>
            ))}
          </ul>
        )}
        <p className="muted small">ID anónimo de este navegador: {history.anonId.slice(0, 8)}</p>
      </Card>
    </div>
  );
}
