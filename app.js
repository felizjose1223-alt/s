(() => {
  const I18N = {
    es: {
      searchPlaceholder: 'Buscar titulares, temas o mercados...',
      searchBtn: 'Buscar',
      refreshBtn: 'Actualizar',
      cat_top: 'Portada',
      cat_business: 'Negocios',
      cat_technology: 'Tecnología',
      cat_science: 'Ciencia',
      cat_health: 'Salud',
      cat_world: 'Mundo',
      cat_sports: 'Deportes',
      cat_entertainment: 'Cultura',
      readMore: 'Leer Nota',
      listen: 'Escuchar',
      stop: 'Detener',
      prev: '← Anterior',
      next: 'Siguiente →',
      page: 'Página',
      tabFull: 'Noticia Completa',
      tabWeb: 'Vista Web',
      sourceOrig: 'Fuente Original',
      liveBadge: 'EDICIÓN EN VIVO',
      demoBadge: 'MODO DEMOSTRACIÓN',
      cacheBadge: 'DESDE CACHÉ'
    },
    en: {
      searchPlaceholder: 'Search headlines, topics or markets...',
      searchBtn: 'Search',
      refreshBtn: 'Refresh',
      cat_top: 'Top Stories',
      cat_business: 'Business',
      cat_technology: 'Technology',
      cat_science: 'Science',
      cat_health: 'Health',
      cat_world: 'World',
      cat_sports: 'Sports',
      cat_entertainment: 'Culture',
      readMore: 'Read Story',
      listen: 'Listen',
      stop: 'Stop',
      prev: '← Previous',
      next: 'Next →',
      page: 'Page',
      tabFull: 'Full Article',
      tabWeb: 'Web View',
      sourceOrig: 'Original Source',
      liveBadge: 'LIVE EDITION',
      demoBadge: 'DEMO MODE',
      cacheBadge: 'CACHED'
    },
    fr: {
      searchPlaceholder: 'Rechercher des titres, sujets ou marchés...',
      searchBtn: 'Rechercher',
      refreshBtn: 'Actualiser',
      cat_top: 'À la une',
      cat_business: 'Économie',
      cat_technology: 'Technologie',
      cat_science: 'Science',
      cat_health: 'Santé',
      cat_world: 'Monde',
      cat_sports: 'Sports',
      cat_entertainment: 'Culture',
      readMore: 'Lire',
      listen: 'Écouter',
      stop: 'Arrêter',
      prev: '← Précédent',
      next: 'Suivant →',
      page: 'Page',
      tabFull: 'Article Complet',
      tabWeb: 'Vue Web',
      sourceOrig: 'Source Originale',
      liveBadge: 'ÉDITION EN DIRECT',
      demoBadge: 'MODE DÉMO',
      cacheBadge: 'EN CACHE'
    }
  };

  const state = {
    lang: 'es',
    category: 'top',
    q: '',
    pageHistory: [''],
    pageIndex: 0,
    nextPageToken: null,
    articles: [],
    activeArticle: null,
    speakingId: null
  };

  const els = {
    newsGrid: document.getElementById('newsGrid'),
    statusText: document.getElementById('statusText'),
    sourceBadge: document.getElementById('sourceBadge'),
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    clearCacheBtn: document.getElementById('clearCacheBtn'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    pageIndicator: document.getElementById('pageIndicator'),
    modal: document.getElementById('articleModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    tabFullText: document.getElementById('tabFullText'),
    tabWebView: document.getElementById('tabWebView'),
    modalBodyText: document.getElementById('modalBodyText'),
    modalBodyWeb: document.getElementById('modalBodyWeb'),
    modalMeta: document.getElementById('modalMeta'),
    modalTitle: document.getElementById('modalTitle'),
    modalImage: document.getElementById('modalImage'),
    modalContent: document.getElementById('modalContent'),
    modalIframe: document.getElementById('modalIframe'),
    modalExternalLink: document.getElementById('modalExternalLink'),
    modalSpeakBtn: document.getElementById('modalSpeakBtn')
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.es[key] || key;
  }

  function applyTranslations() {
    els.searchInput.placeholder = t('searchPlaceholder');
    els.searchBtn.textContent = t('searchBtn');
    els.clearCacheBtn.textContent = t('refreshBtn');
    els.prevPageBtn.textContent = t('prev');
    els.nextPageBtn.textContent = t('next');
    els.tabFullText.textContent = t('tabFull');
    els.tabWebView.textContent = t('tabWeb');
    els.modalExternalLink.textContent = t('sourceOrig');
    els.modalSpeakBtn.textContent = t('listen');

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const k = node.getAttribute('data-i18n');
      node.textContent = t(k);
    });
    updatePaginationUI();
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state.speakingId = null;
    document.querySelectorAll('[data-speak-id]').forEach((btn) => {
      btn.textContent = t('listen');
    });
    els.modalSpeakBtn.textContent = t('listen');
  }

  function toggleSpeech(id, text, btnEl) {
    if (!('speechSynthesis' in window)) {
      alert('Tu navegador no soporta síntesis de voz Web Speech.');
      return;
    }
    if (state.speakingId === id) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = state.lang === 'en' ? 'en-US' : state.lang === 'fr' ? 'fr-FR' : 'es-ES';
    utterance.onend = () => stopSpeech();
    utterance.onerror = () => stopSpeech();
    state.speakingId = id;
    if (btnEl) btnEl.textContent = t('stop');
    window.speechSynthesis.speak(utterance);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(state.lang, { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function renderArticles(articles) {
    els.newsGrid.innerHTML = '';
    articles.slice(0, 16).forEach((art, idx) => {
      const id = art.article_id || `art-${idx}`;
      const img = art.image_url || '/assets/fallback-news.svg';
      const card = document.createElement('article');
      card.className = 'news-card';
      card.innerHTML = `
        <div class="news-card-inner">
          <img src="${img}" alt="" class="card-thumb" loading="lazy" onerror="this.src='/assets/fallback-news.svg'" />
          <div class="card-body">
            <div class="card-meta">
              <span>${art.source_id || 'AURUM NEWS'}</span>
              <span>${formatDate(art.pubDate)}</span>
            </div>
            <h3 class="card-title">${art.title || 'Sin título'}</h3>
            <p class="card-desc">${art.description || art.content || 'Haz clic en Leer Nota para explorar el contenido editorial completo.'}</p>
            <div class="card-actions">
              <button type="button" class="btn-gold-solid" data-open-idx="${idx}">${t('readMore')}</button>
              <button type="button" class="btn-outline" data-speak-id="${id}">${t('listen')}</button>
            </div>
          </div>
        </div>
      `;

      card.querySelector('[data-open-idx]').addEventListener('click', () => openArticleModal(art));
      const speakBtn = card.querySelector('[data-speak-id]');
      speakBtn.addEventListener('click', () => {
        toggleSpeech(id, `${art.title}. ${art.description || ''}`, speakBtn);
      });

      els.newsGrid.appendChild(card);
    });
  }

  async function openArticleModal(art) {
    stopSpeech();
    state.activeArticle = art;
    els.modalMeta.textContent = `${art.source_id || 'AURUM NEWS'} • ${formatDate(art.pubDate)}`;
    els.modalTitle.textContent = art.title || '';
    els.modalImage.src = art.image_url || '/assets/fallback-news.svg';
    els.modalImage.onerror = () => { els.modalImage.src = '/assets/fallback-news.svg'; };
    els.modalExternalLink.href = art.link || '#';

    switchModalTab('text');
    els.modal.classList.remove('hidden');

    const baseText = art.content || art.description || '';
    els.modalContent.innerHTML = `<p>${baseText}</p><p style="color:#9ca3af;font-size:0.9rem;">Cargando extracción editorial ampliada...</p>`;

    if (art.link && art.link.startsWith('http') && !art.link.includes('newsdata.io')) {
      try {
        const res = await fetch(`/api/article-full?url=${encodeURIComponent(art.link)}`);
        const data = await res.json();
        if (data.paragraphs && data.paragraphs.length) {
          els.modalContent.innerHTML = data.paragraphs.map((p) => `<p>${p}</p>`).join('');
          return;
        }
      } catch {
        // Mantener texto base
      }
    }
    els.modalContent.innerHTML = `<p>${baseText || 'Contenido completo disponible en la fuente original.'}</p>`;
  }

  function switchModalTab(tab) {
    if (tab === 'web') {
      els.tabWebView.classList.add('active');
      els.tabFullText.classList.remove('active');
      els.modalBodyText.classList.add('hidden');
      els.modalBodyWeb.classList.remove('hidden');
      els.modalIframe.src = (state.activeArticle && state.activeArticle.link) || 'about:blank';
    } else {
      els.tabFullText.classList.add('active');
      els.tabWebView.classList.remove('active');
      els.modalBodyWeb.classList.add('hidden');
      els.modalBodyText.classList.remove('hidden');
      els.modalIframe.src = 'about:blank';
    }
  }

  function updatePaginationUI() {
    els.pageIndicator.textContent = `${t('page')} ${state.pageIndex + 1}`;
    els.prevPageBtn.disabled = state.pageIndex === 0;
    els.nextPageBtn.disabled = !state.nextPageToken && state.articles.length < 16;
  }

  async function loadNews(forceRefresh = false) {
    stopSpeech();
    const pageToken = state.pageHistory[state.pageIndex] || '';
    const queryParams = {
      category: state.category,
      language: state.lang,
      q: state.q,
      page: pageToken
    };

    if (!forceRefresh) {
      const cached = window.AurumCache.get(queryParams);
      if (cached) {
        state.articles = cached.results || [];
        state.nextPageToken = cached.nextPage || null;
        els.statusText.textContent = `${state.articles.length} titulares cargados (${state.category.toUpperCase()})`;
        els.sourceBadge.textContent = t('cacheBadge');
        renderArticles(state.articles);
        updatePaginationUI();
        return;
      }
    }

    els.statusText.textContent = 'Sincronizando edición editorial...';
    try {
      const qs = new URLSearchParams(queryParams).toString();
      const res = await fetch(`/api/news?${qs}`);
      const data = await res.json();
      state.articles = data.results || window.AURUM_MOCK_NEWS;
      state.nextPageToken = data.nextPage || null;

      window.AurumCache.set(queryParams, data);
      els.statusText.textContent = `${state.articles.length} titulares editoriales disponibles`;
      els.sourceBadge.textContent = data.source === 'newsdata' ? t('liveBadge') : t('demoBadge');
      renderArticles(state.articles);
      updatePaginationUI();
    } catch {
      state.articles = window.AURUM_MOCK_NEWS;
      els.statusText.textContent = 'Mostrando catálogo local de respaldo';
      els.sourceBadge.textContent = t('demoBadge');
      renderArticles(state.articles);
      updatePaginationUI();
    }
  }

  // Event Listeners
  document.querySelectorAll('.cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.category = btn.getAttribute('data-cat');
      state.pageHistory = [''];
      state.pageIndex = 0;
      loadNews();
    });
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lang-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.lang = btn.getAttribute('data-lang');
      state.pageHistory = [''];
      state.pageIndex = 0;
      applyTranslations();
      loadNews();
    });
  });

  els.searchBtn.addEventListener('click', () => {
    state.q = els.searchInput.value.trim();
    state.pageHistory = [''];
    state.pageIndex = 0;
    loadNews();
  });

  els.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      els.searchBtn.click();
    }
  });

  els.clearCacheBtn.addEventListener('click', () => {
    window.AurumCache.clearAll();
    loadNews(true);
  });

  els.prevPageBtn.addEventListener('click', () => {
    if (state.pageIndex > 0) {
      state.pageIndex -= 1;
      loadNews();
    }
  });

  els.nextPageBtn.addEventListener('click', () => {
    if (state.nextPageToken) {
      state.pageIndex += 1;
      state.pageHistory[state.pageIndex] = state.nextPageToken;
      loadNews();
    }
  });

  els.closeModalBtn.addEventListener('click', () => {
    stopSpeech();
    els.modal.classList.add('hidden');
    els.modalIframe.src = 'about:blank';
  });

  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) els.closeModalBtn.click();
  });

  els.tabFullText.addEventListener('click', () => switchModalTab('text'));
  els.tabWebView.addEventListener('click', () => switchModalTab('web'));

  els.modalSpeakBtn.addEventListener('click', () => {
    if (!state.activeArticle) return;
    const text = `${state.activeArticle.title}. ${els.modalContent.innerText}`;
    toggleSpeech('modal-speech', text, els.modalSpeakBtn);
  });

  applyTranslations();
  loadNews();
})();
