import { useEffect, useState } from 'react';

// Rutas propias de la SPA (el servidor devuelve index.html para cada una: ver server/main.py).
export const LEGAL_PATHS = ['/privacidad', '/cookies', '/terminos'];

function current() {
  return { path: window.location.pathname, hash: window.location.hash, screen: window.history.state?.screen ?? null };
}

// screen: pantalla de la portada sin URL propia ('guide' | 'result'). Va en el historial para que el
// botón atrás del navegador vuelva a la portada en vez de salir del sitio.
export function navigate(to, screen = null) {
  window.history.pushState({ inApp: true, screen }, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// Vuelve a la página anterior de la app, o a la portada si se entró directamente por el enlace.
export function goBack() {
  if (window.history.state?.inApp) window.history.back();
  else navigate('/');
}

export function useLocation() {
  const [location, setLocation] = useState(current);
  useEffect(() => {
    const update = () => setLocation(current());
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  return location;
}

export function Link({ to, onClick, ...props }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e);
        // Ctrl/Cmd/Shift + clic y el botón central siguen abriendo una pestaña nueva.
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to);
      }}
      {...props}
    />
  );
}
