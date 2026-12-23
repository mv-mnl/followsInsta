// Extracción de usernames del export de "Descargar tu información" de Instagram (HTML o JSON).
// Todo es puro (sin DOM ni red) para poder probarlo con vitest.

const USERNAME_RE = /^[a-z0-9._]{1,30}$/;
// Rutas de instagram.com que no son perfiles.
const RESERVED = new Set(['accounts', 'explore', 'p', 'reel', 'reels', 'stories', 'direct', 'about', 'legal', 'developer']);

export class ReportError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function normalizeUsername(raw) {
  if (raw == null) return null;
  let u = String(raw).trim();
  u = u.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '');
  u = u.replace(/^_u\//i, '');
  u = u.split(/[/?#]/)[0];
  u = u.replace(/^@/, '').toLowerCase();
  if (!USERNAME_RE.test(u) || RESERVED.has(u)) return null;
  return u;
}

function toSet(values) {
  const set = new Set();
  for (const v of values) {
    const u = normalizeUsername(v);
    if (u) set.add(u);
  }
  return set;
}

export function usersFromHtmlLinks(html) {
  const re = /href\s*=\s*"(https?:\/\/(?:www\.)?instagram\.com\/[^"]+)"/gi;
  return toSet(Array.from(html.matchAll(re), (m) => m[1]));
}

// pending_follow_requests.html guarda el usuario en una celda, no en un enlace.
export function usersFromHtmlTable(html) {
  const re = /(?:Username|Nombre de usuario)\s*<\/td>\s*<td[^>]*>\s*([^<]+?)\s*<\/td>/gi;
  return toSet(Array.from(html.matchAll(re), (m) => m[1]));
}

export function usersFromHtml(html, { preferTable = false } = {}) {
  const first = preferTable ? usersFromHtmlTable(html) : usersFromHtmlLinks(html);
  if (first.size) return first;
  return preferTable ? usersFromHtmlLinks(html) : usersFromHtmlTable(html);
}

// Formatos JSON conocidos: arrays u objetos con elementos { title?, string_list_data: [{ value?, href? }] }.
export function usersFromJson(text) {
  const found = [];
  const walk = (node) => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node.string_list_data)) {
      for (const entry of node.string_list_data) {
        found.push(entry?.value || node.title || entry?.href);
      }
      return;
    }
    Object.values(node).forEach(walk);
  };
  walk(JSON.parse(text));
  return toSet(found);
}

const FILE_KINDS = [
  ['followers', /(?:^|\/)followers(?:_\d+)?\.(html|json)$/i],
  ['following', /(?:^|\/)following\.(html|json)$/i],
  ['pending', /(?:^|\/)pending_follow_requests\.(html|json)$/i],
  ['recentlyUnfollowed', /(?:^|\/)recently_unfollowed_profiles\.(html|json)$/i],
];

export function classifyPath(path) {
  if (path.includes('__MACOSX/')) return null;
  for (const [kind, re] of FILE_KINDS) {
    const m = path.match(re);
    if (m) return { kind, format: m[1].toLowerCase() };
  }
  return null;
}
