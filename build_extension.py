#!/usr/bin/env python3
"""Generate crisp 16/48/128 PNG icons and package MV3 ZIP for Firefox AMO / Edge / Chrome."""
from __future__ import annotations

import os
import zipfile
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))


def make_icon(size: int, out_path: str) -> None:
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    r = max(2, size // 5)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=(15, 23, 42, 255), outline=(16, 185, 129, 255), width=max(1, size // 16))
    # Minimal "MD" arrow / chat mark
    pad = max(3, size // 4)
    d.rectangle([pad, pad, size - pad, size // 2], fill=(56, 189, 248, 255))
    d.rectangle([pad, size // 2 + max(1, size // 14), size - pad - max(2, size // 6), size - pad], fill=(16, 185, 129, 255))
    im.save(out_path)


def main() -> None:
    icons = os.path.join(ROOT, "icons")
    dist = os.path.join(ROOT, "dist")
    os.makedirs(icons, exist_ok=True)
    os.makedirs(dist, exist_ok=True)

    for sz in (16, 48, 128):
        make_icon(sz, os.path.join(icons, f"icon{sz}.png"))

    zip_path = os.path.join(dist, "AI_Chat_to_Obsidian_MD_MV3_v1.0.zip")
    files = [
        "manifest.json",
        "src/formatter.js",
        "src/content.js",
        "src/popup.html",
        "src/popup.js",
        "icons/icon16.png",
        "icons/icon48.png",
        "icons/icon128.png",
    ]
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for rel in files:
            zf.write(os.path.join(ROOT, rel), rel)

    print(f"Built {os.path.basename(zip_path)}: {os.path.getsize(zip_path):,} bytes")


if __name__ == "__main__":
    main()
