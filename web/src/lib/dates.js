const full = new Intl.DateTimeFormat('es', { dateStyle: 'long' });
const short = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long' });
const time = new Intl.DateTimeFormat('es', { hour: 'numeric', minute: '2-digit' });

export const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

// others: fechas junto a las que se muestra; si alguna es del mismo día, se añade la hora para distinguirlas.
function format(formatter, date, others) {
  const d = new Date(date);
  return others.some((o) => o && sameDay(o, d)) ? `${formatter.format(d)} a las ${time.format(d)}` : formatter.format(d);
}

export const longDate = (date, others = []) => format(full, date, others);
export const shortDate = (date, others = []) => format(short, date, others);
