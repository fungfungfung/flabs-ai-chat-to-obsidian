const statusEl = document.getElementById('status');

function setStatus(msg, isErr) {
  statusEl.textContent = msg;
  statusEl.style.color = isErr ? '#fca5a5' : '#6ee7b7';
}

async function grabConversation() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) throw new Error('No active browser tab.');
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['src/content.js'] });
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => (window.__FLABS_EXTRACT_CHAT__ ? window.__FLABS_EXTRACT_CHAT__() : null)
  });
  if (!result || !result.turns || result.turns.length === 0) {
    throw new Error('No chat turns detected. Open ChatGPT, Claude, or Gemini.');
  }
  return result;
}

function getOpts() {
  return {
    obsidianYaml: document.getElementById('chk-yaml').checked,
    includeTimestamps: document.getElementById('chk-meta').checked
  };
}

function triggerDownload(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  chrome.downloads.download({ url, filename, saveAs: false }, () => {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });
}

document.getElementById('btn-dl').addEventListener('click', async () => {
  try {
    const conv = await grabConversation();
    const res = ChatMdFormatter.formatConversation(conv, getOpts());
    triggerDownload(res.filename, res.markdown, 'text/markdown;charset=utf-8');
    setStatus(`Exported ${res.turnCount} turns → ${res.filename}`);
  } catch (e) {
    setStatus(e.message, true);
  }
});

document.getElementById('btn-copy').addEventListener('click', async () => {
  try {
    const conv = await grabConversation();
    const res = ChatMdFormatter.formatConversation(conv, getOpts());
    await navigator.clipboard.writeText(res.markdown);
    setStatus(`Copied ${res.turnCount} turns as Markdown!`);
  } catch (e) {
    setStatus(e.message, true);
  }
});

document.getElementById('btn-json').addEventListener('click', async () => {
  try {
    const conv = await grabConversation();
    const res = ChatMdFormatter.formatConversation(conv, getOpts());
    const jf = res.filename.replace(/\.md$/, '.json');
    triggerDownload(jf, JSON.stringify(conv, null, 2), 'application/json');
    setStatus(`Exported raw JSON (${res.turnCount} turns).`);
  } catch (e) {
    setStatus(e.message, true);
  }
});
