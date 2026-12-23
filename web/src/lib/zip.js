import JSZip from 'jszip';
import { ReportError, classifyPath } from './parser.js';

// Lee el zip en memoria (en el navegador) y extrae solo los archivos de seguidores/seguidos.
export async function readExportZip(file) {
  let zip;
  try {
    zip = await JSZip.loadAsync(file);
  } catch {
    throw new ReportError('not-zip', 'El archivo no es un .zip válido.');
  }
  const entries = Object.values(zip.files).filter((e) => !e.dir && classifyPath(e.name));
  return Promise.all(entries.map(async (e) => ({ path: e.name, date: e.date, text: await e.async('string') })));
}
