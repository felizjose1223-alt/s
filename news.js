const FALLBACK_ARTICLES = [
  {
    article_id: 'aurum-demo-1',
    title: 'Mercados globales impulsan inversión en inteligencia artificial y energía limpia',
    description: 'Analistas financieros destacan un crecimiento sostenido en infraestructura tecnológica y transición energética durante el último trimestre.',
    content: 'Los principales índices bursátiles internacionales cerraron la jornada con ganancias impulsadas por el sector tecnológico y las energías renovables. Firmas de capital institucional han incrementado su exposición en centros de datos de bajo consumo y redes eléctricas inteligentes, proyectando una expansión sólida para el próximo año fiscal.',
    link: 'https://newsdata.io',
    image_url: '/assets/fallback-news.svg',
    pubDate: new Date().toISOString(),
    source_id: 'AURUM Financial Desk',
    category: ['business'],
    language: 'es'
  },
  {
    article_id: 'aurum-demo-2',
    title: 'Nueva arquitectura de procesadores neuromórficos reduce el consumo energético en un 65%',
    description: 'Investigadores presentan un chip inspirado en el cerebro humano capaz de ejecutar modelos de lenguaje localmente.',
    content: 'Un consorcio internacional de ingeniería electrónica ha revelado una nueva generación de procesadores neuromórficos diseñados para ejecutar tareas de inferencia de inteligencia artificial directamente en dispositivos portátiles sin necesidad de conexión permanente a la nube.',
    link: 'https://newsdata.io',
    image_url: '/assets/fallback-news.svg',
    pubDate: new Date(Date.now() - 3600000).toISOString(),
    source_id: 'AURUM Tech Review',
    category: ['technology'],
    language: 'es'
  },
  {
    article_id: 'aurum-demo-3',
    title: 'Descubren exoplaneta templado con atmósfera rica en vapor de agua a 40 años luz',
    description: 'Observaciones espectroscópicas confirman condiciones atmosféricas estables en un planeta rocoso cercano.',
    content: 'Utilizando espectrógrafos de última generación, un equipo de astrofísicos detectó señales claras de vapor de agua y dióxido de carbono en la atmósfera de un exoplaneta situado en la zona habitable de su estrella anfitriona.',
    link: 'https://newsdata.io',
    image_url: '/assets/fallback-news.svg',
    pubDate: new Date(Date.now() - 7200000).toISOString(),
    source_id: 'AURUM Science',
    category: ['science'],
    language: 'es'
  },
  {
    article_id: 'aurum-demo-4',
    title: 'Avance clínico en terapias personalizadas mejora la recuperación cardiovascular',
    description: 'Un estudio multicéntrico demuestra una reducción significativa en complicaciones postoperatorias.',
    content: 'Cardiólogos e investigadores biomédicos publicaron los resultados de un ensayo clínico de fase III que combina biomarcadores genéticos con monitoreo digital continuo para personalizar tratamientos cardiovasculares.',
    link: 'https://newsdata.io',
    image_url: '/assets/fallback-news.svg',
    pubDate: new Date(Date.now() - 10800000).toISOString(),
    source_id: 'AURUM Health',
    category: ['health'],
    language: 'es'
  }
];

function buildExpandedDemoList(lang = 'es', category = 'top', q = '') {
  const list = [];
  for (let i = 0; i < 16; i++) {
    const base = FALLBACK_ARTICLES[i % FALLBACK_ARTICLES.length];
    list.push({
      ...base,
      article_id: `${base.article_id}-${i + 1}`,
      title: i < 4 ? base.title : `[Edición #${i + 1}] ${base.title}`,
      language: lang,
      category: [category || 'top']
    });
  }
  if (q) {
    const term = q.toLowerCase();
    const filtered = list.filter(
      (item) => item.title.toLowerCase().includes(term) || item.description.toLowerCase().includes(term)
    );
    return filtered.length ? filtered : list;
  }
  return list;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.query && req.query.health === '1') {
    return res.status(200).json({
      status: 'ok',
      service: 'AURUM NEWS Serverless Proxy',
      hasApiKey: Boolean(process.env.NEWSDATA_API_KEY && process.env.NEWSDATA_API_KEY !== 'tu_clave_newsdata_aqui')
    });
  }

  const apiKey = process.env.NEWSDATA_API_KEY;
  const { category = 'top', language = 'es', q = '', page = '' } = req.query || {};

  if (!apiKey || apiKey === 'tu_clave_newsdata_aqui') {
    return res.status(200).json({
      status: 'demo',
      source: 'fallback',
      totalResults: 16,
      nextPage: null,
      results: buildExpandedDemoList(language, category, q)
    });
  }

  try {
    const params = new URLSearchParams({
      apikey: apiKey,
      language: language || 'es'
    });
    if (category && category !== 'top') params.append('category', category);
    if (q) params.append('q', q);
    if (page) params.append('page', page);

    const response = await fetch(`https://newsdata.io/api/1/latest?${params.toString()}`);
    const data = await response.json();

    if (!response.ok || data.status !== 'success') {
      return res.status(200).json({
        status: 'demo',
        source: 'fallback',
        warning: data.results?.message || 'Fallback activado por límite o configuración de API',
        totalResults: 16,
        nextPage: null,
        results: buildExpandedDemoList(language, category, q)
      });
    }

    return res.status(200).json({
      status: 'success',
      source: 'newsdata',
      totalResults: data.totalResults || (data.results ? data.results.length : 0),
      nextPage: data.nextPage || null,
      results: data.results || []
    });
  } catch (error) {
    return res.status(200).json({
      status: 'demo',
      source: 'fallback',
      warning: error.message,
      totalResults: 16,
      nextPage: null,
      results: buildExpandedDemoList(language, category, q)
    });
  }
};
