# AI Chat to Obsidian Markdown Exporter (Manifest V3)

Turn any **ChatGPT**, **Claude**, or **Gemini** thread into clean, archival-ready **Obsidian Markdown** in one click — **100% local, zero tracking, zero external servers**.

- Preserves fenced code blocks & language tags
- Normalizes LaTeX delimiters (`\(...\)` → `$...$`, `\[...\]` → `$$...$$`) without touching code blocks
- Adds clean **Obsidian YAML Frontmatter** (`title`, `source`, `url`, `date`, `tags`, `turns`)
- Export as **`.md` download**, **clipboard copy**, or **raw `.json`**

## Zero-Install Web Version

Don't want to install an extension right now? Use the free instant local web tool:
👉 **https://eu-compliance-suite-api-w9d7.vercel.app/chat-to-md**

## Install Extension (Chrome / Edge / Brave / Firefox)

1. Download or build `dist/AI_Chat_to_Obsidian_MD_MV3_v1.0.zip` (`python3 build_extension.py`) and unzip it.
2. **Chrome / Edge / Brave**: Open `chrome://extensions` (or `edge://extensions`) → enable **Developer mode** → click **Load unpacked** → select the unzipped folder.
3. **Firefox**: Open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → pick `manifest.json` (ready for `addons.mozilla.org` AMO).

## More Free Local Tools by F Labs

- [LedgerMint Local Pro](https://eu-compliance-suite-api-w9d7.vercel.app/ledgermint?demo=1) — Offline CSV reconciliation & tax-prep workbench
- [CSV → Markdown Table](https://eu-compliance-suite-api-w9d7.vercel.app/md-table)
- [AI Backtest BS Detector](https://eu-compliance-suite-api-w9d7.vercel.app/backtest-audit)

## License

MIT — built by F Labs.
