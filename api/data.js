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
      await put(`data/${Date.now()}.json`, JSON.stringify(data), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
      if (old.length) await del(old.map((b) => b.url));
    }
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
}
