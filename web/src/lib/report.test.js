import { describe, expect, it } from 'vitest';
import { classifyPath, normalizeUsername, usersFromHtml, usersFromJson } from './parser.js';
import { collectLists, deriveReport, toTxt } from './report.js';

const DIR = 'connections/followers_and_following/';

describe('normalizeUsername', () => {
  it('quita prefijos, barra final y query', () => {
    expect(normalizeUsername('https://www.instagram.com/_u/Ana.B')).toBe('ana.b');
    expect(normalizeUsername('https://www.instagram.com/beto/?hl=es')).toBe('beto');
    expect(normalizeUsername('@carla_')).toBe('carla_');
  });
  it('descarta lo que no es un perfil', () => {
    expect(normalizeUsername('https://www.instagram.com/accounts/login')).toBeNull();
    expect(normalizeUsername('con espacio')).toBeNull();
    expect(normalizeUsername('')).toBeNull();
  });
});

describe('usersFromHtml', () => {
  it('lee enlaces con y sin _u/', () => {
    const html = '<a href="https://www.instagram.com/_u/ana">ana</a><a target="_blank" href="https://www.instagram.com/beto/">b</a>';
    expect([...usersFromHtml(html)]).toEqual(['ana', 'beto']);
  });
  it('lee pendientes en tabla con espacios y saltos de línea (inglés y español)', () => {
    const html = '<tr><td class="x">Username</td>\n  <td class="y"> eva </td></tr><tr><td>Nombre de usuario</td><td>fito</td></tr>';
    expect([...usersFromHtml(html, { preferTable: true })]).toEqual(['eva', 'fito']);
  });
});

describe('usersFromJson', () => {
  it('lee value, title o href según la versión del export', () => {
    const followers = JSON.stringify([{ string_list_data: [{ value: 'ana', href: 'https://www.instagram.com/ana' }] }]);
    const following = JSON.stringify({
      relationships_following: [{ title: 'beto', string_list_data: [{ href: 'https://www.instagram.com/_u/beto' }] }],
    });
    expect([...usersFromJson(followers)]).toEqual(['ana']);
    expect([...usersFromJson(following)]).toEqual(['beto']);
  });
});

describe('classifyPath', () => {
  it('reconoce todos los followers_N y descarta otros archivos', () => {
    expect(classifyPath(`x/${DIR}followers_2.html`)).toEqual({ kind: 'followers', format: 'html' });
    expect(classifyPath(`${DIR}following.json`)).toEqual({ kind: 'following', format: 'json' });
    expect(classifyPath(`${DIR}following_hashtags.json`)).toBeNull();
    expect(classifyPath(`__MACOSX/${DIR}following.html`)).toBeNull();
  });
});

describe('collectLists + deriveReport', () => {
  const link = (u) => `<a href="https://www.instagram.com/${u}">${u}</a>`;
  const files = [
    { path: `${DIR}following.html`, text: ['ana', 'beto', 'carla'].map(link).join('') },
    { path: `${DIR}followers_1.html`, text: link('ana') },
    { path: `${DIR}followers_2.html`, text: link('dani') },
  ];

  it('une todos los archivos de followers y calcula categorías', () => {
    const { lists, warnings } = collectLists(files);
    const r = deriveReport(lists);
    expect(r.followers).toEqual(['ana', 'dani']);
    expect(r.notFollowingBack).toEqual(['beto', 'carla']);
    expect(r.fans).toEqual(['dani']);
    expect(r.mutuals).toEqual(['ana']);
    expect(r.recentlyUnfollowed).toBeNull();
    expect(warnings).toContain('El export no incluye solicitudes pendientes.');
  });

  it('toma como fecha del export la más reciente de los archivos', () => {
    const dated = files.map((f, i) => ({ ...f, date: new Date(Date.UTC(2026, 11, 3 + i)) }));
    expect(collectLists(dated).exportedAt).toBe('2026-12-05T00:00:00.000Z');
    expect(collectLists(files).exportedAt).toBeNull();
  });

  it('compara con un análisis anterior', () => {
    const { lists } = collectLists(files);
    const r = deriveReport(lists, { followers: ['ana', 'eva'] });
    expect(r.newFollowers).toEqual(['dani']);
    expect(r.lostFollowers).toEqual(['eva']);
  });

  it('falla con un mensaje claro si faltan archivos', () => {
    expect(() => collectLists([files[0]])).toThrow(/followers/);
  });
});

describe('toTxt', () => {
  it('genera el formato de la CLI', () => {
    expect(toTxt('FANS', ['a', 'b'])).toBe('FANS (2):\n1. a\n2. b\n');
  });
});
