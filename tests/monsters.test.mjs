import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert';

const root = path.resolve(import.meta.dirname, '..');
const src = readFileSync(path.join(root, 'game.js'), 'utf8');

function slice(startMark, endMark) {
  const i = src.indexOf(startMark);
  const j = src.indexOf(endMark, i);
  return src.slice(i, j);
}

test('每个区域引用的怪物索引都存在，且 Boss 在池子里', () => {
  const monBlock = slice('var TOWER_FLOORS = [', '];');
  const names = [...monBlock.matchAll(/name:'([^']+)'/g)].map(m => m[1]);
  const total = names.length;
  assert(total >= 36, '怪物数量至少 36');
  const regBlock = slice('var REGIONS = [', '];');
  const entries = [...regBlock.matchAll(/arena:(\d+), monsters:\[([\d,]+)\], boss:(\d+)/g)];
  assert(entries.length === 7 || entries.length >= 7, '区域配置存在');
  for (const e of entries) {
    const ids = e[2].split(',').map(Number);
    const boss = Number(e[3]);
    ids.forEach(id => assert(id >= 0 && id < total, `怪物索引越界：${id} / ${total}`));
    assert(ids.includes(boss), `Boss 必须在怪物池里：${e[0]}`);
  }
});
