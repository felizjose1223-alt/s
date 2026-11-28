window.AurumCache = {
  PREFIX: 'aurum_news_cache_v1_',
  TTL_MS: 10 * 60 * 1000, // 10 minutos

  buildKey(params) {
    return this.PREFIX + JSON.stringify(params);
  },

  get(params) {
    try {
      const raw = localStorage.getItem(this.buildKey(params));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.timestamp > this.TTL_MS) {
        localStorage.removeItem(this.buildKey(params));
        return null;
      }
      return parsed.data;
    } catch {
      return null;
    }
  },

  set(params, data) {
    try {
      localStorage.setItem(
        this.buildKey(params),
        JSON.stringify({ timestamp: Date.now(), data })
      );
    } catch {
      // Ignorar si localStorage está lleno
    }
  },

  clearAll() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(this.PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  }
};
