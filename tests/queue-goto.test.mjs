import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('队列行携带定位信息：探索带区域、研究带科技、制作带配方、战斗留空', () => {
  assert.ok(code.includes("target:'craft', focus:j.rid, pending:false"), '制作行缺配方 focus');
  assert.ok(code.includes("target:'tech', focus:techResearch.id, pending:false"), '研究行缺科技 focus');
  assert.ok(code.includes("time:Math.round(exploreProgress) + '%', target:'tower', focus:exploreView, pending:false"), '探索行缺区域 focus');
  assert.ok(code.includes("target:'tower', focus:id, pending:true, xq:id"), '探索轮换行缺区域 focus');
  assert.ok(code.includes("target:'tower', focus:'', pending:false"), '战斗行应留空 focus');
  assert.ok(code.includes("focus:(a.id || a.rid || ''), qkind:a.k"), '排队行缺 focus/qkind');
});

test('统一跳转函数 queueGoto：探索定位到具体地图、战斗回战斗视图', () => {
  assert.ok(code.includes('function queueGoto(target, kind, focus)'), '缺 queueGoto 定义');
  assert.ok(code.includes("if (kind === 'explore' || kind === 'exploreq') {"), '缺探索分支');
  assert.ok(code.includes('var r = focus ? regionById(focus) : null;'), '缺区域 focus 解析');
  assert.ok(code.includes("towerViewOpen = false; battlePeek = false;"), '探索跳转未关闭塔楼层表/战斗回看');
  assert.ok(code.includes("regionTab = 'over'; regionViewId = focus; forgeOpen = false;"), '探索跳转未定位到地图详情');
  assert.ok(code.includes("} else if (kind === 'battle') {\n        battlePeek = false;"), '战斗跳转未回战斗视图');
  assert.ok(code.includes('openMenu(target || curPanel);'), '未落到 openMenu');
});

test('统一跳转函数：研究切分组、制作切分类，未知 focus 安全退化', () => {
  assert.ok(code.includes("} else if (target === 'tech' && focus) {"), '缺研究分支');
  assert.ok(code.includes('if (t) techActive = t.group;'), '研究未切分组');
  assert.ok(code.includes("} else if (target === 'craft' && focus) {"), '缺制作分支');
  assert.ok(code.includes('if (cr) craftTab = craftCat(cr);'), '制作未切分类');
  assert.ok(code.includes('var t = techById(focus);'), '未用 techById 校验');
  assert.ok(code.includes('var cr = recipeById(focus);'), '未用 recipeById 校验');
});

test('跳转接线：胶囊、完整队列页、任务入口三处都走 queueGoto', () => {
  const gotoCalls = code.match(/queueGoto\(/g) || [];
  assert.ok(gotoCalls.length >= 4, `queueGoto 出现次数过少：${gotoCalls.length}（定义1 + 胶囊1 + 队列页1 + 任务1）`);
  assert.ok(code.includes("queueDockSetOpen(false, false);\n        queueGoto(go.getAttribute('data-qgo')"), '胶囊未接 queueGoto');
  assert.ok(code.includes("if (go) queueGoto(go.getAttribute('data-qgo'), go.getAttribute('data-qkind'), go.getAttribute('data-qfocus'));"), '队列页未接 queueGoto');
  assert.ok(code.includes("queueGoto(dest, (dest === 'tower' && exploreView)"), '任务入口未复用 queueGoto');
});

test('两处行渲染都带 data-qgo/kind/focus，视觉上有可点提示', () => {
  assert.ok(code.includes("' data-qgo=\"' + esc(r.target || '') + '\" data-qkind=\"' + esc(r.kind || '') + '\" data-qfocus=\"' + esc(r.focus || '') + '\"'"), '胶囊行缺跳转属性');
  assert.ok(code.includes("' data-qgo=\"' + esc(r.target || '') + '\" data-qkind=\"' + esc(r.kind || '') + '\" data-qfocus=\"' + esc(r.focus || '') + '\">' +\n      '<span class=\"qp-ico\">"), '完整队列页行缺跳转属性');
  assert.ok(code.includes("+ ' qgoto\"' + goAttr"), '胶囊行缺 qgoto class');
  assert.ok(code.includes('class="qp-row qgoto '), '队列页行缺 qgoto class');
  assert.ok(html.includes('.qgoto { cursor: pointer; }'), '缺可点光标');
  assert.ok(html.includes('.qp-row.qgoto:hover'), '缺 hover 反馈');
  assert.ok(html.includes(".qp-row.qgoto .qp-name::after, .qd-row.qgoto .cq-name::after"), '缺箭头提示');
});

test('不破坏既有语义：只改视图状态，不动进度/存档', () => {
  const fnStart = code.indexOf('function queueGoto(');
  const fnEnd = code.indexOf('function updateRailEdge(', fnStart);
  const fn = code.slice(fnStart, fnEnd);
  assert.ok(!/persist\(|save\(|exploreProgress\s*=|craftJob|actionQueue\s*=/.test(fn), 'queueGoto 不应写进度或存档');
  assert.doesNotMatch(fn, /toast\(/, '跳转不刷 toast，避免打扰');
});
