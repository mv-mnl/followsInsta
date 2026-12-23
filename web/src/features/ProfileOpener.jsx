import { useEffect, useRef, useState } from 'react';
import { Alert, Button } from '../components/ui';
import { isTouch } from '../lib/device.js';

// Tope por clic, para no abrir cientos de pestañas de golpe.
const BATCH = 50;

export const profileUrl = (user) => `https://www.instagram.com/${user}/`;

// Abre los perfiles de una lista en pestañas nuevas, por orden, recordando cuáles ya se abrieron.
// Sin permiso de ventanas emergentes, el navegador solo deja abrir una pestaña por clic.
export function ProfileOpener({ users, opened, onOpened, onReset, onClose }) {
  const [touch] = useState(isTouch); // en móvil, solo de uno en uno
  const [blocked, setBlocked] = useState(false);
  const firstRef = useRef(null);
  const resetRef = useRef(null);
  const pending = users.filter((u) => !opened.has(u));
  const done = users.length - pending.length;
  const batch = Math.min(BATCH, pending.length);

  useEffect(() => {
    firstRef.current?.focus();
  }, []);

  // Al terminar desaparece el botón con el foco: pasarlo a «Empezar de nuevo».
  const finished = pending.length === 0;
  useEffect(() => {
    if (finished) resetRef.current?.focus();
  }, [finished]);

  function open(count) {
    const ok = [];
    for (const user of pending.slice(0, count)) {
      const win = window.open(profileUrl(user), '_blank');
      if (!win) break;
      win.opener = null;
      ok.push(user);
    }
    setBlocked(ok.length < Math.min(count, pending.length));
    if (ok.length) onOpened(ok);
  }

  function reset() {
    setBlocked(false);
    onReset(users);
  }

  return (
    <div className="opener">
      <p className="opener__progress" role="status">
        {pending.length === 0 ? `Abriste los ${users.length} perfiles de esta lista.` : `Llevas ${done} de ${users.length} perfiles abiertos.`}
      </p>

      {pending.length > 0 && (
        <>
          <div className="opener__actions">
            <Button variant="primary" icon="external" ref={firstRef} onClick={() => open(1)}>
              Abrir @{pending[0]}
            </Button>
            {!touch && batch > 1 && (
              <Button onClick={() => open(batch)}>{batch === pending.length ? `Abrir los ${batch} restantes` : `Abrir los siguientes ${batch}`}</Button>
            )}
          </div>
          <p className="opener__hint">
            {touch
              ? 'Se abre en una pestaña nueva o en la app de Instagram, y queda marcado en la lista. Al volver aquí, el botón abre el siguiente.'
              : 'Cada perfil se abre en una pestaña nueva y queda marcado en la lista. Para abrirlos todos de golpe, permite antes las ventanas emergentes de este sitio en tu navegador.'}
          </p>
        </>
      )}

      {blocked && (
        <Alert tone="warning" title={touch ? 'El navegador bloqueó la pestaña' : 'El navegador bloqueó algunas pestañas'}>
          {touch
            ? 'Permite las ventanas emergentes en los ajustes del navegador y vuelve a pulsar el botón, o toca el usuario en la lista.'
            : 'Permite las ventanas emergentes de este sitio desde el icono de la barra de direcciones y vuelve a pulsar el botón, o ábrelos de uno en uno.'}
        </Alert>
      )}

      <div className="opener__actions">
        {done > 0 && (
          <Button variant="ghost" ref={resetRef} onClick={reset}>
            Empezar de nuevo
          </Button>
        )}
        <Button variant="ghost" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
}
