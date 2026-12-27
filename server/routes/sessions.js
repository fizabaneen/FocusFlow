import { Router } from 'express';
import { createHash, randomUUID } from 'node:crypto';
import { link, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const uuid = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;
const categories = new Set(['Work', 'Study', 'Creative', 'Personal', 'Other']);
const router = Router();

function sessionFrom(body) {
  if (!body || typeof body !== 'object') return null;
  const { id, minutes, completedAt, category = 'Other' } = body;
  if (typeof id !== 'string' || !uuid.test(id) || !Number.isInteger(minutes)
    || minutes < 1 || minutes > 180 || !categories.has(category)
    || typeof completedAt !== 'string' || !Number.isFinite(Date.parse(completedAt))
    || new Date(completedAt).toISOString() !== completedAt) return null;
  return { id, minutes, completedAt, category };
}

async function files(owner, session) {
  const root = process.env.FOCUSFLOW_DATA_DIR || fileURLToPath(new URL('../.sessions/', import.meta.url));
  const dir = join(root, owner);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const read = async (file) => JSON.parse(await readFile(join(dir, file), 'utf8'));
  if (!session) {
    const names = (await readdir(dir)).filter((name) => name.endsWith('.json'));
    return Promise.all(names.map(read));
  }
  const name = session.id + '.json';
  const tmp = join(dir, randomUUID() + '.tmp');
  await writeFile(tmp, JSON.stringify(session), { flag: 'wx', mode: 0o600 });
  try {
    await link(tmp, join(dir, name));
    return { created: true, session };
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    return { created: false, session: await read(name) };
  } finally {
    await unlink(tmp);
  }
}

async function store(owner, session) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url && !token && !process.env.VERCEL) return files(owner, session);
  if (!url?.startsWith('https://') || !token) throw new Error('Missing session storage configuration');

  async function command(op, ...args) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([op, 'focusflow:sessions:' + owner, ...args]),
      signal: AbortSignal.timeout(4500),
    });
    const { result, error } = await response.json();
    if (!response.ok || error || result == null) throw new Error('Session storage unavailable');
    return result;
  }

  if (!session) return (await command('HVALS')).map((item) => JSON.parse(item));
  const created = await command('HSETNX', session.id, JSON.stringify(session));
  if (created === 1) return { created: true, session };
  return { created: false, session: JSON.parse(await command('HGET', session.id)) };
}

router.all('/', async (request, response) => {
  response.set('Cache-Control', 'private, no-store');
  const credential = /^Bearer (.+)$/i.exec(request.get('Authorization') || '')?.[1];
  if (!credential || !uuid.test(credential)) return response.status(401).json({ error: 'A device token is required' });
  const owner = createHash('sha256').update(credential).digest('hex');
  try {
    if (request.method === 'GET') {
      const sessions = await store(owner);
      sessions.sort((a, b) => b.completedAt.localeCompare(a.completedAt));
      return response.json({ sessions });
    }
    if (request.method !== 'POST') return response.set('Allow', 'GET, POST, OPTIONS').sendStatus(405);
    const session = sessionFrom(request.body);
    if (!session) return response.status(400).json({ error: 'Invalid session' });
    const saved = await store(owner, session);
    if (JSON.stringify(saved.session) !== JSON.stringify(session)) {
      return response.status(409).json({ error: 'Session ID already in use' });
    }
    return response.status(saved.created ? 201 : 200).json({ session: saved.session });
  } catch {
    return response.status(503).json({ error: 'Session storage unavailable. Retry later.' });
  }
});

export default router;
