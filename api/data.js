import { put, list, del } from '@vercel/blob';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const latest = async () => (await list({ prefix: 'data/' })).blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));
  try {
    if (req.method === 'GET') {
      const [file] = await latest();
      return res.json(file ? await (await fetch(file.url)).json() : null);
    }
    const pass = process.env.ADMIN_PASSWORD;
    if (req.method !== 'POST' || !pass || decodeURIComponent(req.headers['x-password'] || '') !== pass)
      return res.status(401).json({ error: 'unauthorized' });
    const { action, image, data } = req.body;
    if (action === 'upload') {
      const [head, b64] = String(image).split(',');
      if (head !== 'data:image/jpeg;base64') return res.status(400).json({ error: 'format' });
      const blob = await put('foto/img.jpg', Buffer.from(b64, 'base64'), { access: 'public', addRandomSuffix: true, contentType: 'image/jpeg' });
      return res.json({ url: blob.url });
    }
    if (action === 'save') {
      const old = await latest();
      const urls = (d) => [d?.profil, ...(d?.galeri || []).map((p) => p.id)].filter(Boolean);
      const prev = old[0] ? await (await fetch(old[0].url)).json() : null;
      const gone = urls(prev).filter((u) => !urls(data).includes(u));
      await put(`data/${Date.now()}.json`, JSON.stringify(data), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
      const trash = [...old.map((b) => b.url), ...gone];
      if (trash.length) await del(trash);
    }
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server', detail: req.method === 'POST' ? e.message : undefined });
  }
}
