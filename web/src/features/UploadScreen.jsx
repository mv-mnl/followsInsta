import { useRef, useState } from 'react';
import { Alert, Button, Card, Checkbox, EmptyState, Spinner } from '../components/ui';
import { longDate } from '../lib/dates.js';
import { isTouch } from '../lib/device.js';
import { entryDate } from '../lib/history.js';
import { Link } from '../lib/router.jsx';

export function UploadScreen({ loading, error, remember, onRememberChange, onFile, history, onOpenEntry, onClearHistory, onOpenGuide }) {
  const inputRef = useRef(null);
  const [touch] = useState(isTouch);
  const [dragging, setDragging] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  function pick(files) {
    const file = files?.[0];
    if (file && !loading) onFile(file);
  }

  return (
    <div className="screen">
      <section className="hero">
        <div className="hero__text">
          <h1 className="hero__title">¿Quién no te sigue de vuelta?</h1>
          <p className="hero__lead">
            Con el .zip que te da Instagram verás quién no te devuelve el follow, quién te sigue sin que lo sigas y qué solicitudes siguen sin
            respuesta.
          </p>
          <Alert tone="success">El archivo se lee en tu navegador y no se sube a ningún servidor.</Alert>
        </div>

        <div className="hero__drop">
          <div
            className={`dropzone${dragging ? ' is-dragging' : ''}${loading ? ' is-loading' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              if (!loading) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files);
            }}
          >
            <div className="dropzone__preview" aria-hidden="true">
              <span className="dropzone__bar dropzone__bar--following" />
              <span className="dropzone__bar dropzone__bar--followers" />
            </div>
            {loading ? (
              <p className="dropzone__status" role="status">
                <Spinner /> Leyendo tu archivo…
              </p>
            ) : (
              !touch && <p className="dropzone__title">{dragging ? 'Suéltalo para analizarlo' : 'Arrastra aquí tu .zip'}</p>
            )}
            <Button variant="primary" icon="upload" onClick={() => inputRef.current?.click()} disabled={loading}>
              Elegir archivo .zip
            </Button>
            <Button variant="ghost" className="dropzone__help" onClick={onOpenGuide} disabled={loading}>
              ¿Aún no lo tienes? Mira cómo pedirlo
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

          {error && (
            <Alert tone="error" title="No se pudo analizar el archivo">
              {error}
            </Alert>
          )}

          <Checkbox
            checked={remember}
            disabled={loading}
            onChange={(e) => onRememberChange(e.target.checked)}
            label="Recordar este resultado para compararlo con el próximo"
          />
          <p className="hero__note">
            Si la marcas, el resultado se guarda solo en este navegador.{' '}
            <Link to="/cookies" className="hero__note-link">
              Qué se guarda y cómo borrarlo
            </Link>
          </p>
        </div>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="section-title">
          Cómo pedirle el archivo a Instagram
        </h2>
        <ol className="steps__list">
          <li className="steps__item">
            <span className="steps__text">En la app de Instagram o en instagram.com, abre la configuración y ve a Cuenta de Meta, Tu información y permisos y Exportar tu información.</span>
          </li>
          <li className="steps__item">
            <span className="steps__text">
              Exporta tu perfil de Instagram al dispositivo con el intervalo Desde el principio. Si no, pueden faltar seguidores antiguos.
            </span>
          </li>
          <li className="steps__item">
            <span className="steps__text">Cuando Instagram te avise, descarga el .zip y súbelo aquí tal cual, sin descomprimirlo.</span>
          </li>
        </ol>
        <div>
          <Button onClick={onOpenGuide}>Ver la guía con capturas</Button>
        </div>
      </section>

      <Card className="history" aria-labelledby="history-title">
        <h2 id="history-title" className="section-title">
          Tus análisis anteriores
        </h2>

        {history.entries.length === 0 ? (
          <EmptyState title="Aún no hay análisis guardados">Marca la casilla de recordar antes de analizar, o guarda el resultado al verlo, y aparecerá aquí.</EmptyState>
        ) : (
          <ul className="history__list">
            {history.entries.map((entry, i) => (
              <li key={entry.id} className="history__item">
                <div>
                  <p className="history__date">Export del {longDate(entryDate(entry), history.entries.filter((e) => e !== entry).map(entryDate))}</p>
                  <p className="history__meta">
                    {entry.lists.followers.length} seguidores, {entry.lists.following.length} seguidos
                  </p>
                </div>
                <Button onClick={() => onOpenEntry(i)} disabled={loading}>
                  Ver resultado
                </Button>
              </li>
            ))}
          </ul>
        )}
        <p className="history__note">Se guarda solo en este navegador.</p>
        {history.entries.length > 0 && (
          <div className="history__actions">
            {confirmClear ? (
              <>
                <Button
                  variant="danger"
                  icon="trash"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                >
                  Sí, borrar {history.entries.length === 1 ? 'el análisis' : `los ${history.entries.length} análisis`}
                </Button>
                <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                  Cancelar
                </Button>
              </>
            ) : (
              <Button variant="danger" icon="trash" onClick={() => setConfirmClear(true)} disabled={loading}>
                Borrar historial
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
