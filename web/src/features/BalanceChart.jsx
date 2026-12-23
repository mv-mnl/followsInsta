import { useEffect, useRef, useState } from 'react';

// "Venn lineal": dos barras alineadas por la intersección.
//   Sigues     [ no te siguen | mutuos ]
//   Te siguen                 [ mutuos | fans ]
// Las medidas van como atributos SVG (la CSP prohíbe style=""); los colores, en app.css.

const ROW_LABEL = 24; // alto reservado para la etiqueta de cada fila
const BAR = 44; // = --chart-bar-height
const GAP = 8;
const MIN_SEGMENT = 10; // = --chart-min-segment
const MIN_LABEL_WIDTH = 44; // ancho mínimo para escribir la cifra dentro del segmento

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

// Reparte el ancho proporcionalmente, con un mínimo visible para los segmentos no vacíos.
export function segmentWidths(counts, width) {
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  const widths = counts.map((n) => (n ? Math.max(MIN_SEGMENT, (n / total) * width) : 0));
  const excess = widths.reduce((a, b) => a + b, 0) - width;
  const largest = widths.indexOf(Math.max(...widths));
  widths[largest] -= excess;
  return widths;
}

export function BalanceChart({ notFollowingBack, mutuals, fans, selected, onSelect }) {
  const [ref, width] = useWidth();
  const [wa, wm, wf] = segmentWidths([notFollowingBack, mutuals, fans], width);
  const following = notFollowingBack + mutuals;
  const followers = mutuals + fans;

  const y1 = ROW_LABEL;
  const y2 = ROW_LABEL + BAR + GAP;
  const height = y2 + BAR + ROW_LABEL;

  const segments = [
    { id: 'notFollowingBack', tone: 'following', x: 0, y: y1, w: wa, n: notFollowingBack },
    { id: 'mutuals', tone: 'mutual', x: wa, y: y1, w: wm, n: mutuals },
    { id: 'mutuals', tone: 'mutual', x: wa, y: y2, w: wm, n: null },
    { id: 'fans', tone: 'followers', x: wa + wm, y: y2, w: wf, n: fans },
  ];
  const hasSelection = segments.some((s) => s.id === selected);

  return (
    <figure className="chart" ref={ref}>
      <figcaption className="visually-hidden">
        Sigues a {following} cuentas y te siguen {followers}: {mutuals} mutuas, {notFollowingBack} no te siguen de vuelta y {fans} te siguen sin que
        tú las sigas.
      </figcaption>
      {width > 0 && (
        <svg className="chart__svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <text className="chart__row-label" x={0} y={y1 - 8}>
            Sigues a {following}
          </text>
          <text className="chart__row-label" x={Math.min(wa, width - 120)} y={y2 + BAR + 18}>
            Te siguen {followers}
          </text>
          {/* Guía vertical que marca dónde empieza la intersección */}
          {wa > 0 && <line className="chart__guide" x1={wa} x2={wa} y1={y1 - 4} y2={y2 + BAR + 4} />}
          {segments.map(
            (s, i) =>
              s.w > 0 && (
                <g
                  key={i}
                  className={`chart__segment chart__segment--${s.tone}${s.id === selected ? ' is-selected' : ''}${hasSelection && s.id !== selected ? ' is-dimmed' : ''}`}
                  onClick={() => onSelect(s.id)}
                >
                  <rect x={s.x + 1} y={s.y} width={Math.max(s.w - 2, 1)} height={BAR} rx={4} />
                  {s.n != null && s.w >= MIN_LABEL_WIDTH && (
                    <text className="chart__count" x={s.x + 12} y={s.y + BAR / 2} dominantBaseline="central">
                      {s.n}
                    </text>
                  )}
                </g>
              ),
          )}
        </svg>
      )}
    </figure>
  );
}
