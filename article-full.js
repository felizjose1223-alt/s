module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { url } = req.query || {};
  if (!url) {
    return res.status(400).json({ status: 'error', message: 'Falta el parámetro url' });
  }

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ status: 'error', message: 'Protocolo no permitido' });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AurumNewsBot/1.0; +https://aurumnews.local)'
      }
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return res.status(200).json({
        status: 'partial',
        content: '',
        message: `El sitio de origen respondió con estado ${response.status}`
      });
    }

    const html = await response.text();
    const paragraphs = [];
    const regex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let match;
    while ((match = regex.exec(html)) !== null) {
      const clean = match[1]
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
      if (clean.length > 60) {
        paragraphs.push(clean);
      }
      if (paragraphs.length >= 14) break;
    }

    return res.status(200).json({
      status: paragraphs.length ? 'success' : 'partial',
      paragraphs,
      content: paragraphs.join('\n\n')
    });
  } catch (err) {
    return res.status(200).json({
      status: 'partial',
      content: '',
      message: err.message
    });
  }
};
