import json
import os
import shutil
import subprocess
import unittest
import zipfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class TestMv3Extension(unittest.TestCase):
    def test_manifest_and_zip(self):
        with open(os.path.join(ROOT, "manifest.json"), encoding="utf-8") as f:
            mf = json.load(f)
        self.assertEqual(mf["manifest_version"], 3)
        self.assertIn("gecko", mf["browser_specific_settings"])
        self.assertIn("activeTab", mf["permissions"])

        for sz in (16, 48, 128):
            with Image.open(os.path.join(ROOT, "icons", f"icon{sz}.png")) as im:
                self.assertEqual(im.size, (sz, sz))

        zp = os.path.join(ROOT, "dist", "AI_Chat_to_Obsidian_MD_MV3_v1.0.zip")
        with zipfile.ZipFile(zp, "r") as zf:
            names = set(zf.namelist())
            for req in ("manifest.json", "src/formatter.js", "src/content.js", "src/popup.html", "src/popup.js", "icons/icon128.png"):
                self.assertIn(req, names)

    def test_formatter_js_via_node(self):
        if not shutil.which("node"):
            self.skipTest("node not installed")
        js = (
            f"const f=require({os.path.join(ROOT, 'src', 'formatter.js')!r});"
            "const r=f.formatConversation({"
            "title:'Test Chat',source:'Claude',url:'https://claude.ai/chat/1',"
            "exportedAt:'2026-12-23T00:00:00Z',"
            "turns:[{role:'user',content:'Show \\\\(x^2\\\\)'},{role:'assistant',content:'Done',codeBlocks:[{lang:'python',code:'print(1)'}]}]"
            "},{obsidianYaml:true,includeTimestamps:true});"
            "if(!r.markdown.includes('tags: [ai-chat, claude]')) throw new Error('missing yaml');"
            "if(!r.markdown.includes('$x^2$')) throw new Error('latex not cleaned');"
            "if(!r.markdown.includes('```python\\nprint(1)\\n```')) throw new Error('code fence missing');"
            "console.log(r.filename);"
        )
        out = subprocess.check_output(["node", "-e", js], text=True).strip()
        self.assertEqual(out, "2026-12-23-test-chat.md")


if __name__ == "__main__":
    unittest.main()
