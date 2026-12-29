import { SaveDataV1 } from './types';

const BACKUP_PREFIX = 'TTTI1.';

/** Simple deterministic 32-bit FNV-1a checksum to detect corrupted/truncated save codes. */
function checksumHex(payload: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  for (let i = 0; i < binary.length; i += 3) {
    const a = binary.charCodeAt(i);
    const b = i + 1 < binary.length ? binary.charCodeAt(i + 1) : 0;
    const c = i + 2 < binary.length ? binary.charCodeAt(i + 2) : 0;
    const triplet = (a << 16) | (b << 8) | c;
    result += chars[(triplet >> 18) & 63];
    result += chars[(triplet >> 12) & 63];
    result += i + 1 < binary.length ? chars[(triplet >> 6) & 63] : '=';
    result += i + 2 < binary.length ? chars[triplet & 63] : '=';
  }
  return result;
}

function decodeBase64Utf8(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Int16Array(128).fill(-1);
  for (let i = 0; i < chars.length; i++) {
    lookup[chars.charCodeAt(i)] = i;
  }
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c1 = lookup[clean.charCodeAt(i)] ?? -1;
    const c2 = lookup[clean.charCodeAt(i + 1)] ?? -1;
    const c3 = clean[i + 2] === '=' ? -2 : (lookup[clean.charCodeAt(i + 2)] ?? -1);
    const c4 = clean[i + 3] === '=' ? -2 : (lookup[clean.charCodeAt(i + 3)] ?? -1);
    if (c1 < 0 || c2 < 0 || c3 === -1 || c4 === -1) {
      throw new Error('Invalid base64 character');
    }
    bytes.push((c1 << 2) | (c2 >> 4));
    if (c3 >= 0) bytes.push(((c2 & 15) << 4) | (c3 >> 2));
    if (c4 >= 0) bytes.push(((c3 & 3) << 6) | c4);
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

export function exportSaveCode(save: SaveDataV1): string {
  const json = JSON.stringify(save);
  const b64 = encodeBase64Utf8(json);
  const sig = checksumHex(b64);
  return `${BACKUP_PREFIX}${sig}.${b64}`;
}

export function importSaveCode(code: string): { ok: true; data: SaveDataV1 } | { ok: false; error: string } {
  const trimmed = code.trim();
  if (!trimmed.startsWith(BACKUP_PREFIX)) {
    return { ok: false, error: 'Unrecognized save code format.' };
  }
  const rest = trimmed.slice(BACKUP_PREFIX.length);
  const dotIdx = rest.indexOf('.');
  if (dotIdx !== 8) {
    return { ok: false, error: 'Save code is missing its integrity checksum.' };
  }
  const sig = rest.slice(0, 8);
  const b64 = rest.slice(9);
  if (checksumHex(b64) !== sig) {
    return { ok: false, error: 'Save code failed integrity check (possibly corrupted).' };
  }
  try {
    const parsed = JSON.parse(decodeBase64Utf8(b64)) as Partial<SaveDataV1>;
    if (
      parsed.schemaVersion !== 1 ||
      !parsed.profile ||
      typeof parsed.xp !== 'number' ||
      !parsed.stats ||
      !parsed.equipped ||
      !parsed.settings
    ) {
      return { ok: false, error: 'Save code structure is invalid or unsupported.' };
    }
    return { ok: true, data: parsed as SaveDataV1 };
  } catch {
    return { ok: false, error: 'Could not decode save code payload.' };
  }
}
