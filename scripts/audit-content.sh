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
const uniEquip=[...new Set((s.match(/id:\s*'uni_[a-z]+'/g)||[]).map(x=>x.match(/'([^']+)'/)[1]))];
const osEquip=[...new Set((s.match(/id:\s*'os_[a-z]+_[a-z]+'/g)||[]).map(x=>x.match(/'([^']+)'/)[1]))];
const osSets=[...new Set(osEquip.map(x=>x.replace(/_(weapon|armor|head|shoes|amulet)$/,'')))];
console.log('便灵 SKINS:',skins.length,'->',skins.join(', '));
console.log('装备件数:',baseEquip.length+uniEquip.length+osEquip.length,'= 基础',baseEquip.length,'+ 专属',uniEquip.length,'+ 套装',osEquip.length);
console.log('套装数:',5+osSets.length+uniEquip.length,'= 基础 5 + os',osSets.length,'+ 专属',uniEquip.length);
console.log('配方 RECIPES:',recipes.length);
JS

echo
if [ -f assets/generated/catalog_spirits.json ]; then
python3 - <<'PY'
import json,glob,re
game=open('game.js',encoding='utf-8').read()
ids=set(re.findall(r"id:\s*'([^']+)'",game))
s=json.load(open('assets/generated/catalog_spirits.json'))['spirits']
miss=[x['name'] for x in s if x['id'] not in ids or not glob.glob('assets/art/s_%s.webp'%x['id'])]
print('已接入便灵:',len(s)-len(miss),'/',len(s), ('；未接入: '+', '.join(miss)) if miss else '')
c=json.load(open('assets/generated/consumables/catalog.json'))
allc=c['potions']+c['dishes']
miss=[x['name'] for x in allc if x['id'] not in ids]
print('已接入消耗品:',len(allc)-len(miss),'/',len(allc), ('；未接入: '+', '.join(miss)) if miss else '')
eq=json.load(open('assets/generated/catalog_equipment.json'))['equipment']
art={x.split('/')[-1] for x in glob.glob('assets/art/u_*.webp')}
miss=['u_%s.webp'%x['id'] for x in eq if 'u_%s.webp'%x['id'] not in art]
print('便灵装备素材:',len(eq),'件；未接入:',len(miss))
PY
else
  echo 'assets/generated 不存在（可能被清理或换了机器）'
fi