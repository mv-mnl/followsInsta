import { useId, useRef } from 'react';
import './ui.css';

export function Spinner({ label }) {
  return (
    <>
      <span className="spinner" aria-hidden="true" />
      {label && <span className="visually-hidden">{label}</span>}
    </>
  );
}

export function Button({ variant = 'secondary', size, loading = false, disabled, children, className = '', ...props }) {
  const classes = ['btn', `btn--${variant}`, size && `btn--${size}`, className].filter(Boolean).join(' ');
  return (
    <button type="button" className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function Card({ as: Tag = 'section', className = '', ...props }) {
  return <Tag className={`card ${className}`} {...props} />;
}

export function Alert({ tone = 'info', title, children }) {
  const live = tone === 'error' ? 'alert' : 'status';
  return (
    <div className={`alert alert--${tone}`} role={live}>
      {title && <p className="alert__title">{title}</p>}
      {children && <div>{children}</div>}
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
export function Tabs({ label, tabs, selected, onSelect, children }) {
  const baseId = useId();
  const refs = useRef({});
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
        {tabs.map((tab) => {
          const active = tab.id === selected;
          return (
            <button
              key={tab.id}
              ref={(el) => (refs.current[tab.id] = el)}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={active}
              aria-controls={`${baseId}-panel`}
              tabIndex={active ? 0 : -1}
              className="tabs__tab"
              onClick={() => onSelect(tab.id)}
            >
              {tab.label}
              {tab.count != null && <span className="tabs__badge">{tab.count}</span>}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${selected}`} tabIndex={0} className="tabs__panel">
        {children}
      </div>
    </div>
  );
}
