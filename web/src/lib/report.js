import { ReportError, classifyPath, usersFromHtml, usersFromJson } from './parser.js';

const sorted = (iterable) => Array.from(iterable).sort();

// files: [{ path, text, date? }] con los archivos relevantes del zip.
// Devuelve las listas "crudas" (lo que se guarda en el historial) y la fecha del export
// (la más reciente de los archivos del zip, que Instagram fecha al generarlo).
export function collectLists(files) {
  const sets = { followers: new Set(), following: new Set(), pending: new Set(), recentlyUnfollowed: new Set() };
  const present = {};
  const warnings = [];
  let exportedAt = null;

  for (const { path, text, date } of files) {
    const info = classifyPath(path);
    if (!info) continue;
    present[info.kind] = true;
    if (date instanceof Date && !Number.isNaN(date.getTime()) && (!exportedAt || date > exportedAt)) exportedAt = date;
    try {
      const users = info.format === 'json' ? usersFromJson(text) : usersFromHtml(text, { preferTable: info.kind === 'pending' });
      users.forEach((u) => sets[info.kind].add(u));
    } catch {
      warnings.push(`No se pudo leer ${path}.`);
    }
  }

  if (!present.followers || !present.following) {
    throw new ReportError(
      'missing-files',
      'El zip no contiene followers_*.html/json y following.html/json. Asegúrate de exportar la sección "Seguidores y seguidos".',
    );
  }
  if (!sets.followers.size && !sets.following.size) {
    throw new ReportError('empty', 'No se encontró ningún usuario en el export. Puede que Instagram haya cambiado el formato.');
  }
  if (!present.pending) warnings.push('El export no incluye solicitudes pendientes.');

  return {
    lists: {
      followers: sorted(sets.followers),
      following: sorted(sets.following),
      pending: sorted(sets.pending),
      recentlyUnfollowed: present.recentlyUnfollowed ? sorted(sets.recentlyUnfollowed) : null,
    },
    warnings,
    exportedAt: exportedAt ? exportedAt.toISOString() : null,
  };
}

// Calcula las categorías a partir de las listas crudas.
export function deriveReport(lists, previousLists = null) {
  const followers = new Set(lists.followers);
  const following = new Set(lists.following);
  const report = {
    followers: lists.followers,
    following: lists.following,
    notFollowingBack: lists.following.filter((u) => !followers.has(u)),
    fans: lists.followers.filter((u) => !following.has(u)),
    mutuals: lists.following.filter((u) => followers.has(u)),
    pending: lists.pending ?? [],
    recentlyUnfollowed: lists.recentlyUnfollowed ?? null,
    newFollowers: null,
    lostFollowers: null,
  };
  if (previousLists) {
    const prev = new Set(previousLists.followers);
    report.newFollowers = lists.followers.filter((u) => !prev.has(u));
    report.lostFollowers = previousLists.followers.filter((u) => !followers.has(u));
  }
  return report;
}

// Mismo formato que resultados/*.txt de la CLI, compatible con open_profiles.py.
export function toTxt(title, users) {
  return [`${title} (${users.length}):`, ...users.map((u, i) => `${i + 1}. ${u}`)].join('\n') + '\n';
}
