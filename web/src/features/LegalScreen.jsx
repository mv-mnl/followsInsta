import { useEffect, useRef } from 'react';
import { Button } from '../components/ui';
import { goBack } from '../lib/router.jsx';
import { UPDATED, VERSION } from '../legal/documents.jsx';

export function LegalScreen({ doc, hash, history, onClearHistory }) {
  const headingRef = useRef(null);

  // Con #ancla (p. ej. el enlace «Borrar mis datos guardados») se va a esa sección; si no, al título.
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    } else {
      headingRef.current?.focus();
    }
  }, [hash]);

  return (
    <div className="screen">
      <div>
        <Button variant="ghost" icon="back" onClick={goBack} className="back">
          Volver
        </Button>
      </div>

      <header className="guide-head">
        <h1 className="guide-head__title" ref={headingRef} tabIndex={-1}>
          {doc.title}
        </h1>
        <p className="guide-head__lead">{doc.lead}</p>
        <p className="legal__meta">
          Versión {VERSION}, actualizada el {UPDATED}.
        </p>
      </header>

      <div className="legal">
        {doc.sections.map((section) => (
          <section key={section.id} className="legal__section" aria-labelledby={section.id}>
            <h2 id={section.id} className="legal__title" tabIndex={-1}>
              {section.title}
            </h2>
            {section.body({ history, onClearHistory })}
          </section>
        ))}
      </div>
    </div>
  );
}
