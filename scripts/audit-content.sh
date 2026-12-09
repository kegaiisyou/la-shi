#!/usr/bin/env bash
# 内容盘点：代码里真正可玩的内容 vs assets/generated 里只有美术的内容。
set -euo pipefail
cd "$(dirname "$0")/.."

node - <<'JS'
const fs=require('fs');
const s=fs.readFileSync('game.js','utf8');
function block(start){
  const i=s.indexOf(start);
  if(i<0) throw new Error('找不到 '+start);
  const j=s.indexOf('\n  ];',i);
  return s.slice(i,j);
}
const ids=b=>(b.match(/id:\s*'[^']+'/g)||[]).map(x=>x.match(/'([^']+)'/)[1]);
const skins=ids(block('var SKINS = ['));
const recipes=ids(block('var RECIPES = ['));
const baseEquip=ids(block('var EQUIP_ITEMS = ['));
const osEquip=[...new Set((s.match(/id:\s*'os_[a-z]+_[a-z]+'/g)||[]).map(x=>x.match(/'([^']+)'/)[1]))];
const osSets=[...new Set(osEquip.map(x=>x.replace(/_(weapon|armor|head|shoes|amulet)$/,'')))];
console.log('便灵 SKINS:',skins.length,'->',skins.join(', '));
console.log('装备件数:',baseEquip.length+osEquip.length,'= 基础',baseEquip.length,'+ 套装',osEquip.length);
console.log('套装数:',5+osSets.length,'= 基础 5 + os',osSets.length);
console.log('配方 RECIPES:',recipes.length);
JS

echo
if [ -f assets/generated/catalog_spirits.json ]; then
python3 - <<'PY'
import json,glob
s=json.load(open('assets/generated/catalog_spirits.json'))['spirits']
print('生成但未接入的便灵:',len(s),'->',', '.join(x['name'] for x in s))
c=json.load(open('assets/generated/consumables/catalog.json'))
print('生成但未接入的消耗品:',len(c['potions'])+len(c['dishes']),'= 药水',len(c['potions']),'+ 料理',len(c['dishes']))
print('便灵装备素材:',len(glob.glob('assets/generated/equipment/*.png')),'件')
PY
else
  echo 'assets/generated 不存在（可能被清理或换了机器）'
fi