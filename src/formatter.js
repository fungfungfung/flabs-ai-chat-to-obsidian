/**
 * Pure Markdown & Obsidian YAML formatter for exported AI chat turns.
 * Shared across popup UI and Node.js unit tests (CommonJS + browser global).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.ChatMdFormatter = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function slugify(title) {
    return (title || 'ai-chat-export')
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'ai-chat-export';
  }

  function cleanLatex(text) {
    // Normalize common raw display delimiters without altering code fences
    const parts = (text || '').split(/(```[\s\S]*?```)/g);
    return parts.map((seg, i) => {
      if (i % 2 === 1) return seg;
      return seg
        .replace(/\\\[/g, '$$\n')
        .replace(/\\\]/g, '\n$$')
        .replace(/\\\(/g, '$')
        .replace(/\\\)/g, '$')
        .trim();
    }).join('');
  }

  function formatConversation(payload, opts) {
    const options = Object.assign({ obsidianYaml: true, includeTimestamps: true }, opts || {});
    const title = (payload.title || 'AI Conversation').replace(/"/g, '\\"').trim();
    const source = payload.source || 'AI Chat';
    const url = payload.url || '';
    const isoDate = (payload.exportedAt || new Date().toISOString()).slice(0, 10);
    const turns = Array.isArray(payload.turns) ? payload.turns : [];

    const out = [];
    if (options.obsidianYaml) {
      out.push('---');
      out.push(`title: "${title}"`);
      out.push(`source: "${source}"`);
      if (url) out.push(`url: "${url}"`);
      out.push(`date: ${isoDate}`);
      out.push(`tags: [ai-chat, ${slugify(source)}]`);
      out.push(`turns: ${turns.length}`);
      out.push('---');
      out.push('');
    }
    out.push(`# ${payload.title || 'AI Conversation'}`);
    out.push('');
    if (options.includeTimestamps && url) {
      out.push(`> Exported from **${source}** on ${isoDate} · [Original link](${url})`);
      out.push('');
    }

    turns.forEach((turn, idx) => {
      const roleLabel = turn.role === 'user' ? 'User' : (source || 'Assistant');
      out.push(`## ${idx + 1}. ${roleLabel}`);
      out.push('');
      let body = cleanLatex(turn.content || '');
      if (Array.isArray(turn.codeBlocks) && turn.codeBlocks.length > 0 && !body.includes('```')) {
        body += '\n\n' + turn.codeBlocks.map(cb => {
          const lang = (cb.lang || '').replace(/[^a-zA-Z0-9_+-]/g, '');
          return '```' + lang + '\n' + (cb.code || '').trimEnd() + '\n```';
        }).join('\n\n');
      }
      out.push(body || '*(empty message)*');
      out.push('');
    });

    return {
      markdown: out.join('\n').trim() + '\n',
      filename: `${isoDate}-${slugify(payload.title)}.md`,
      turnCount: turns.length
    };
  }

  return { formatConversation, slugify, cleanLatex };
});
