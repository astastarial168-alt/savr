export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt required' });

  const key = process.env.GROQ_KEY;
  if (!key) return res.status(500).json({ error: 'GROQ_KEY not configured' });

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile', // best free Groq model
        max_tokens: 1400,
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content: 'You are a price extraction engine. Always respond with only a valid JSON array. No markdown, no explanation, no backticks.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || 'Groq API error');

    // Return in same shape as Anthropic so frontend works unchanged
    const text = data.choices?.[0]?.message?.content || '[]';
    return res.status(200).json({
      content: [{ type: 'text', text }],
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
