#!/usr/bin/env bash
# Injects the shared animation CSS/JS into every top-level .html page.
# Safe to re-run: skips any file that already references animations.css.
set -euo pipefail

cd "$(dirname "$0")"

PY=python3
python3 --version >/dev/null 2>&1 || PY=python

CSS_TAG='<link rel="stylesheet" href="/assets/animations.css">'
JS_TAG='<script src="/assets/animations.js" defer></script>'

changed=0
total=0

for f in *.html; do
  [ -f "$f" ] || continue
  total=$((total + 1))

  if grep -q "animations.css" "$f"; then
    continue
  fi
  if ! grep -q "</head>" "$f" || ! grep -q "</body>" "$f"; then
    echo "SKIP (no </head> or </body>): $f"
    continue
  fi

  "$PY" - "$f" "$CSS_TAG" "$JS_TAG" <<'PYEOF'
import sys
path, css_tag, js_tag = sys.argv[1], sys.argv[2], sys.argv[3]
with open(path, "r", encoding="utf-8", errors="ignore") as fh:
    content = fh.read()
content = content.replace("</head>", css_tag + "</head>", 1)
content = content.replace("</body>", js_tag + "</body>", 1)
with open(path, "w", encoding="utf-8") as fh:
    fh.write(content)
PYEOF

  changed=$((changed + 1))
done

echo "Done. Updated $changed of $total .html files."
