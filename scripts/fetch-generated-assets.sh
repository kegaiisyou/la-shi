#!/usr/bin/env bash
# 从线上把 assets/generated 的“已生成、未接入”素材拉回本地。
# 注：2026-12-16 托管迁到 GitHub Pages（只发布入库文件），assets/generated 未入库，
#     不再存在于线上；未接入素材已归档 docs/_archive/。本脚本保留作历史参考。
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="https://kegaiisyou.github.io/la-shi"
DEST="assets/generated"
mkdir -p "$DEST"

for f in catalog_spirits.json catalog_equipment.json catalog_sets.json consumables/catalog.json; do
  mkdir -p "$DEST/$(dirname "$f")"
  curl -fsSL "$BASE/assets/generated/$f" -o "$DEST/$f"
  echo "ok $f"
done

python3 - <<'PY' > /tmp/ls_generated_files.txt
import json
out=set()
s=json.load(open('assets/generated/catalog_spirits.json'))['spirits']
for x in s:
    out.add(x['file'])
    out.add(x['equip']['file'])
try:
    e=json.load(open('assets/generated/catalog_equipment.json'))
    items=e.get('equipment') or e.get('items') or []
    for x in items:
        if x.get('file'): out.add('equipment/'+x['file'].split('/')[-1])
except Exception:
    pass
c=json.load(open('assets/generated/consumables/catalog.json'))
for x in c['potions']+c['dishes']:
    out.add('consumables/'+x['file'])
for p in sorted(out):
    print(p)
PY

N=0; SKIP=0; FAIL=0
while IFS= read -r rel; do
  [ -z "$rel" ] && continue
  mkdir -p "$DEST/$(dirname "$rel")"
  if [ -s "$DEST/$rel" ]; then
    SKIP=$((SKIP+1)); continue
  fi
  if curl -fsSL "$BASE/assets/generated/$rel" -o "$DEST/$rel"; then
    N=$((N+1))
  else
    echo "FAIL $rel"; FAIL=$((FAIL+1))
  fi
done < /tmp/ls_generated_files.txt

echo "下载 $N，已存在跳过 $SKIP，失败 $FAIL"
echo "目录：$DEST"
[ "$FAIL" -eq 0 ]