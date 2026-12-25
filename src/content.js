/**
 * Read-only DOM extractor for ChatGPT, Claude, and Gemini conversations.
 * Never transmits any data externally — runs strictly on user click.
 */
(function () {
  function detectSource(host) {
    if (host.includes('chatgpt.com') || host.includes('openai.com')) return 'ChatGPT';
    if (host.includes('claude.ai')) return 'Claude';
    if (host.includes('gemini.google.com')) return 'Gemini';
    return 'AI Chat';
  }

  function extractTextWithCode(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('button, svg, .sr-only').forEach(n => n.remove());
    const pres = Array.from(clone.querySelectorAll('pre'));
    pres.forEach((pre, idx) => {
      const codeEl = pre.querySelector('code');
      const cls = (codeEl && codeEl.className) || pre.className || '';
      const m = cls.match(/language-([a-zA-Z0-9_+-]+)/);
      const lang = m ? m[1] : '';
      const raw = (codeEl ? codeEl.textContent : pre.textContent) || '';
      const fenced = `\n\`\`\`${lang}\n${raw.trimEnd()}\n\`\`\`\n`;
      const marker = document.createTextNode(fenced);
      pre.replaceWith(marker);
    });
    return (clone.innerText || clone.textContent || '').trim();
  }

  function extractTurns(source) {
    const turns = [];
    if (source === 'ChatGPT') {
      document.querySelectorAll('[data-message-author-role]').forEach(el => {
        const role = el.getAttribute('data-message-author-role') === 'user' ? 'user' : 'assistant';
        const content = extractTextWithCode(el);
        if (content) turns.push({ role, content });
      });
    } else if (source === 'Claude') {
      document.querySelectorAll('[data-testid="user-message"], .font-claude-message').forEach(el => {
        const role = el.getAttribute('data-testid') === 'user-message' ? 'user' : 'assistant';
        const content = extractTextWithCode(el);
        if (content) turns.push({ role, content });
      });
    } else if (source === 'Gemini') {
      document.querySelectorAll('user-query, model-response, .query-text, .model-response-text').forEach(el => {
        const tag = el.tagName.toLowerCase();
        const role = (tag === 'user-query' || el.classList.contains('query-text')) ? 'user' : 'assistant';
        const content = extractTextWithCode(el);
        if (content) turns.push({ role, content });
      });
    }
    return turns;
  }

  window.__FLABS_EXTRACT_CHAT__ = function () {
    const source = detectSource(location.hostname);
    const turns = extractTurns(source);
    return {
      source,
      title: document.title.replace(/\s*[-|–]\s*(ChatGPT|Claude|Gemini).*$/i, '').trim() || `${source} Chat`,
      url: location.href,
      exportedAt: new Date().toISOString(),
      turns
    };
  };
})();
