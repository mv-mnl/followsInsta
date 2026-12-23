// Historial guardado SOLO en este navegador (localStorage). Nunca se envía al servidor.
const KEY = 'followsinsta:v1';
const MAX_ENTRIES = 10;

function randomId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  // randomUUID solo existe en contextos seguros (https/localhost).
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function loadHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data && typeof data.anonId === 'string' && Array.isArray(data.entries)) return data;
  } catch {
    // Datos corruptos o localStorage no disponible: empezar de cero.
  }
  return { anonId: randomId(), entries: [] };
}

function persist(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // Cuota excedida o modo privado.
  }
}

// Devuelve el historial actualizado, o null si no se pudo guardar.
export function addEntry(lists, exportedAt = null) {
  const data = loadHistory();
  const entry = { id: randomId(), createdAt: new Date().toISOString(), exportedAt, lists };
  const next = { ...data, entries: [entry, ...data.entries].slice(0, MAX_ENTRIES) };
  return persist(next) ? next : null;
}

// Fecha que identifica un análisis: la del export; las entradas antiguas solo tienen la del análisis.
export function entryDate(entry) {
  return entry.exportedAt ?? entry.createdAt;
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nada que borrar.
  }
  return loadHistory();
}
