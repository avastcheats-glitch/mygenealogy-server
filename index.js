import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import { createWorker } from 'tesseract.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/rewrite', async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'OPENAI_API_KEY not set' });
    const { text, model = 'gpt-4o-mini' } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'text is required' });

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: 'Você é um editor especializado em paleografia e genealogia. Reescreva o texto OCR em português moderno, mantendo nomes próprios, locais e datas fiéis. Melhore legibilidade, pontuação e acentuação, sem inventar dados.' },
          { role: 'user', content: text }
        ]
      })
    });
    if (!r.ok) return res.status(500).json({ error: 'openai_error', detail: await r.text() });
    const data = await r.json();
    const out = data?.choices?.[0]?.message?.content?.trim() || text;
    res.json({ text: out });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.post('/translate', async (req, res) => {
  try {
    const { text, target = 'pt' } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'text is required' });
    const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=' + encodeURIComponent(target) + '&q=' + encodeURIComponent(text);
    const r = await fetch(url);
    if (!r.ok) return res.status(500).json({ error: 'translate_error', status: r.status });
    const data = await r.json();
    const translated = Array.isArray(data?.[0]) ? data[0].map(x => x[0]).join('') : '';
    res.json({ text: translated || text });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.post('/ocr', async (req, res) => {
  try {
    const { imageDataUrl, langs = ['eng'] } = req.body || {};
    if (!imageDataUrl) return res.status(400).json({ error: 'imageDataUrl is required' });
    const langStr = Array.isArray(langs) && langs.length ? langs.join('+') : 'eng';

    const worker = await createWorker({ langPath: 'https://tessdata.projectnaptha.com/4.0.0' });
    await worker.loadLanguage(langStr);
    await worker.initialize(langStr);
    const { data: { text } } = await worker.recognize(imageDataUrl);
    await worker.terminate();

    res.json({ text: text || '' });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('mygenealogy-server listening on ' + PORT));
