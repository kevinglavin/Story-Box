"""Build the standalone story-box.html from the editable src directory."""
import re
from html import escape
from pathlib import Path


def render(source_dir):
    html = (source_dir / "index.html").read_text(encoding="utf-8")
    styles = re.compile(r'<link rel="stylesheet" href="([^"]+)">')
    html = styles.sub(lambda m: "<style>" + (source_dir / m[1]).read_text(encoding="utf-8") + "</style>", html)
    deferred = re.compile(r'\s*<script defer src="([^"]+)"></script>')
    scripts = []
    for filename in deferred.findall(html):
        script = (source_dir / filename).read_text(encoding="utf-8")
        script = re.sub(r"</script", lambda _: r"<\/script", script, flags=re.IGNORECASE)
        scripts.append(f'<script data-source="{escape(filename, quote=True)}">\n{script}\n</script>')
    if not scripts:
        raise ValueError("No deferred scripts found in src/index.html")
    return deferred.sub("", html).replace("</body>", "\n".join(scripts) + "\n</body>")


if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    (root / "story-box.html").write_bytes(render(root / "src").encode("utf-8"))
    print("Built story-box.html")
