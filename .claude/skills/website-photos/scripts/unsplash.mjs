#!/usr/bin/env node
// Search Unsplash, pick photos and keep their credits. Run without arguments for help.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// Node only follows HTTPS_PROXY (used in cloud sessions) when this variable is set at start-up.
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const run = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' } });
  process.exit(run.status ?? 1);
}

const SKILL = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = process.env.UNSPLASH_CACHE || join(SKILL, 'cache');
const PICKED = join(SKILL, 'photos.json');
const API = 'https://api.unsplash.com';
const CREDIT_TAGS = 'utm_source=casa_de_dinero&utm_medium=referral';
const KEEP_FREE = 5;
const HOUR = 3600e3;

const stop = message => { console.error(message); process.exit(1); };
const load = (file, fallback) => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback;
const save = (file, data) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(data, null, 2) + '\n'); };
const limitFile = join(CACHE, 'limit.json');

async function request(url) {
  const limit = load(limitFile, null);
  if (limit && limit.remaining <= KEEP_FREE && Date.now() - limit.at < HOUR) {
    stop(`Stopped: only ${limit.remaining} requests are left this hour. Try again in ${Math.ceil((limit.at + HOUR - Date.now()) / 60e3)} minutes.`);
  }
  const key = process.env.UNSPLASH_ACCESS_KEY;
  const headers = { 'Accept-Version': 'v1', ...(key && { Authorization: `Client-ID ${key}` }) };
  let res;
  try { res = await fetch(url, { headers }); } catch (e) { stop(`Could not reach Unsplash: ${e.cause?.message || e.message}`); }
  const remaining = res.headers.get('x-ratelimit-remaining');
  if (remaining !== null) { save(limitFile, { remaining: Number(remaining), at: Date.now() }); console.log(`Requests left this hour: ${remaining}`); }
  if (res.status === 401) stop('Unsplash did not accept the key. See "The access key" in SKILL.md.');
  if (res.status === 403 && remaining === '0') stop('The hourly request limit is used up. Try again within an hour.');
  if (!res.ok) stop(`Unsplash answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

const slim = p => ({
  id: p.id, width: p.width, height: p.height, color: p.color, alt: p.alt_description || p.description || '',
  raw: p.urls.raw, thumb: p.urls.small, page: `${p.links.html}?${CREDIT_TAGS}`, download: p.links.download_location,
  photographer: p.user.name, profile: `${p.user.links.html}?${CREDIT_TAGS}`
});

async function search(query, { orientation = '', page = '1' }) {
  const name = [query, orientation, page].filter(Boolean).join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = join(CACHE, 'searches', `${name}.json`);
  let photos = load(file, null);
  if (photos) console.log('From the cache, no request used.');
  else {
    const params = new URLSearchParams({ query, page, per_page: '30', content_filter: 'high', ...(orientation && { orientation }) });
    photos = (await request(`${API}/search/photos?${params}`)).results.map(slim);
    save(file, photos);
  }
  if (!photos.length) return console.log('No photos found. Try simpler words.');
  photos.forEach((p, i) => console.log(`${String(i + 1).padStart(2)}  ${p.id}  ${p.width}x${p.height}  ${p.photographer}  ${p.alt.slice(0, 70)}`));
  const sheet = file.replace(/json$/, 'html');
  writeFileSync(sheet, `<!DOCTYPE html><meta charset="utf-8"><title>Photo choices</title><style>body{margin:8px;font:12px sans-serif;columns:6;column-gap:8px}figure{margin:0 0 8px;break-inside:avoid}img{width:100%;display:block}</style>${photos.map((p, i) => `<figure><img src="${p.thumb.replace(/&/g, '&amp;')}" alt=""><figcaption>${i + 1}. ${p.id}</figcaption></figure>`).join('')}`);
  console.log(`Contact sheet: ${relative(process.cwd(), sheet)}`);
}

async function pick(id, { use = '', alt = '' }) {
  const picked = load(PICKED, []);
  const known = picked.find(p => p.id === id);
  if (!known) {
    const { readdirSync } = await import('node:fs');
    const dir = join(CACHE, 'searches');
    const found = existsSync(dir) && readdirSync(dir).filter(f => f.endsWith('.json')).flatMap(f => load(join(dir, f), [])).find(p => p.id === id);
    if (!found) stop(`Photo ${id} is not in any saved search. Search for it first.`);
    // Unsplash asks for this call whenever a photo is put to use. It downloads nothing.
    await request(found.download);
    const { thumb, download, ...keep } = found;
    picked.push({ use, ...keep, alt: alt || keep.alt });
  } else {
    if (use) known.use = use;
    if (alt) known.alt = alt;
    console.log('Already recorded with Unsplash, no request used.');
  }
  save(PICKED, picked);
  const p = picked.find(p => p.id === id);
  console.log(`Image:  ${p.raw}&auto=format&fit=crop&q=80&w=900&h=1200\nAlt:    ${p.alt}\nCredit: Photo by <a href="${p.profile}">${p.photographer}</a> on <a href="https://unsplash.com/?${CREDIT_TAGS}">Unsplash</a>`);
}

function drop(id) {
  const picked = load(PICKED, []);
  if (!picked.some(p => p.id === id)) stop(`Photo ${id} is not in photos.json.`);
  save(PICKED, picked.filter(p => p.id !== id));
  console.log(`Removed ${id} from photos.json.`);
}

const [command, target, ...rest] = process.argv.slice(2);
const options = {};
for (let i = 0; i < rest.length; i += 2) {
  const key = rest[i].replace(/^--/, '');
  if (!['orientation', 'page', 'use', 'alt'].includes(key) || rest[i + 1] === undefined) stop(`Unknown or incomplete option: ${rest[i]}`);
  options[key] = rest[i + 1];
}
if (command === 'search' && target) await search(target, options);
else if (command === 'pick' && target) await pick(target, options);
else if (command === 'drop' && target) drop(target);
else console.log(`Usage:
  unsplash.mjs search "<words>" [--orientation portrait|landscape|squarish] [--page 2]
  unsplash.mjs pick <photo id> [--use "<where it goes>"] [--alt "<what it shows>"]
  unsplash.mjs drop <photo id>`);
