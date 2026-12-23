import { useId, useRef } from 'react';
import './ui.css';

// Iconos de trazo (24×24). Siempre decorativos: el texto acompañante da el significado.
const ICONS = {
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  back: 'M15 5l-7 7 7 7',
  up: 'M5 15l7-7 7 7',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  download: 'M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14',
  upload: 'M12 20V9m0 0l-4.5 4.5M12 9l4.5 4.5M5 4h14',
  info: 'M12 11v6M12 7.5v.5M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0',
  alert: 'M12 9v4M12 16.5v.5M10.3 4.2L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  save: 'M6 4h12v17l-6-4.5L6 21z',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
};

export function Icon({ name, className = '' }) {
  return (
    <svg className={`icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Spinner({ label }) {
  return (
    <>
      <span className="spinner" aria-hidden="true" />
      {label && <span className="visually-hidden">{label}</span>}
    </>
  );
}

export function Button({ variant = 'secondary', icon, loading = false, disabled, children, className = '', ...props }) {
  const classes = ['btn', `btn--${variant}`, className].filter(Boolean).join(' ');
  return (
    <button type="button" className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <Spinner /> : icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

export function Card({ as: Tag = 'section', className = '', ...props }) {
  return <Tag className={`card ${className}`} {...props} />;
}

const ALERT_ICONS = { info: 'info', error: 'alert', warning: 'alert', success: 'lock' };

export function Alert({ tone = 'info', icon, title, children }) {
  const live = tone === 'error' ? 'alert' : 'status';
  return (
    <div className={`alert alert--${tone}`} role={live}>
      <Icon name={icon ?? ALERT_ICONS[tone]} className="alert__icon" />
      <div className="alert__body">
        {title && <p className="alert__title">{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}

export function TextField({ label, hideLabel = false, ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : 'field__label'}>
        {label}
      </label>
      <input id={id} className="field__input" {...props} />
    </div>
  );
}

export function Checkbox({ label, ...props }) {
  return (
    <label className="checkbox">
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="empty">
      <p className="empty__title">{title}</p>
      {children && <p>{children}</p>}
    </div>
  );
}

// Pestañas accesibles (patrón WAI-ARIA): flechas, Inicio y Fin mueven el foco.
// Cada pestaña admite size 'lg' y tone ('following' | 'mutual' | 'followers'); breakBefore empieza otra fila.
// En móvil, la fila de pestañas pequeñas se desliza en horizontal.
export function Tabs({ label, tabs, selected, onSelect, children }) {
  const baseId = useId();
  const refs = useRef({});

  const rows = [];
  for (const tab of tabs) {
    if (!rows.length || tab.breakBefore) rows.push([]);
    rows.at(-1).push(tab);
  }

  function onKeyDown(event) {
    // Partir de la pestaña con foco (puede no ser la seleccionada).
    const focused = tabs.findIndex((t) => refs.current[t.id] === document.activeElement);
    const index = focused === -1 ? tabs.findIndex((t) => t.id === selected) : focused;
    const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
    onSelect(next.id);
    refs.current[next.id]?.focus();
  }

  return (
    <div className="tabs">
      <div role="tablist" aria-label={label} className="tabs__list" onKeyDown={onKeyDown}>
        {rows.map((row) => (
          <div key={row[0].id} role="presentation" className={`tabs__row${row[0].size === 'lg' ? ' tabs__row--lg' : ''}`}>
            {row.map((tab) => {
              const active = tab.id === selected;
              const lg = tab.size === 'lg';
              const classes = ['tabs__tab', lg && 'tabs__tab--lg', tab.tone && `tabs__tab--${tab.tone}`].filter(Boolean).join(' ');
              const count = tab.count != null && <span className="tabs__count">{tab.count}</span>;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    refs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${tab.id}`}
                  aria-selected={active}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={active ? 0 : -1}
                  className={classes}
                  onClick={() => onSelect(tab.id)}
                >
                  {lg && count}
                  <span className="tabs__label">{tab.label}</span>
                  {!lg && count}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${selected}`} tabIndex={0} className="tabs__panel">
        {children}
      </div>
    </div>
  );
}
