export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { q } = req.body;
  if (!q) return res.status(400).json({ error: 'Query required' });

  const key = process.env.SERPER_KEY;
  if (!key) return res.status(500).json({ error: 'SERPER_KEY not configured' });

  try {
    const r = await fetch('https://google.serper.dev/shopping', {
      method: 'POST',
      headers: { 'X-API-KEY': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ q, gl: 'in', hl: 'en', num: 20 }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message || 'Serper error');
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
