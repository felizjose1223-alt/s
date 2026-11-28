# AURUM NEWS — Portal Editorial de Noticias

Portal informativo moderno desarrollado con **Node.js / Express**, **Vercel Serverless Functions**, **NewsData.io API**, síntesis de voz **Web Speech TTS** y soporte multi-idioma (`ES`, `EN`, `FR`).

**Autor / Arquitecto:** Ing. Juancito Peña Vizcaíno (`@JuancitoDevV`)

## Características principales
- **Arquitectura híbrida:** Funciona tanto en servidor local (`node server.js`) como desplegado en Vercel sin cambios de código.
- **16 tarjetas editoriales por página:** Diseño de lujo con bordes dorados animados, tipografía editorial y botones inferiores alineados.
- **Multi-idioma (`ES` / `EN` / `FR`):** Traducción dinámica de interfaz y consulta filtrada por idioma.
- **Lectura en voz alta (TTS):** Narración integrada en tarjetas y en vista de lectura completa.
- **Caché inteligente + Modo Respaldo:** Reduce consumo de cuota de API y garantiza funcionamiento continuo incluso sin API key configurada.

## Instalación y ejecución rápida
1. Abre una terminal dentro de la carpeta `portal-noticias-gold`.
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Edita el archivo `.env` y coloca tu API key de [NewsData.io](https://newsdata.io/) en `NEWSDATA_API_KEY`.
4. Inicia el servidor:
   ```bash
   npm start
   ```
5. Abre en tu navegador: `http://localhost:3000`
