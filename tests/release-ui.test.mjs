import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8');
const release = fs.readFileSync(new URL('../release.sh', import.meta.url), 'utf8');
const syncMeta = fs.readFileSync(new URL('../scripts/sync-version-meta.sh', import.meta.url), 'utf8');

test('手机端引导卡避让左侧导航，不再遮挡更多按钮', () => {
  assert.match(html, /@media \(max-width: 600px\) \{\s*\.guide-card \{\s*left: 70px; right: 8px; width: auto;/s);
});

test('关键触控热区至少 44px', () => {
  assert.match(html, /\.hud-acts \.icon \{ width: 44px; height: 44px; \}/);
  assert.match(html, /button\.flush \{[^}]*min-height: 44px;/s);
  assert.match(html, /\.gd-skip \{[^}]*width: 44px; height: 44px;/s);
  assert.match(html, /\.menu-rail button \{[^}]*height: 44px; min-height: 44px;/s);
});

test('发版前强制同步远端并拒绝旧版本号', () => {
  assert.match(release, /git fetch origin main --quiet/);
  assert.match(release, /LOCAL_HEAD=\$\(git rev-parse HEAD\)/);
  assert.match(release, /REMOTE_HEAD=\$\(git rev-parse origin\/main\)/);
  assert.match(release, /新版本必须大于当前版本/);
});

test('发版命令禁止 Git Bash 路径转换，容忍 Pages 构建延迟，且不再依赖 CloudBase', () => {
  assert.match(release, /export MSYS_NO_PATHCONV=1/);
  assert.doesNotMatch(release, /@cloudbase\/cli|tcb hosting deploy/);
  assert.match(release, /GitHub Pages 从 main 分支自动发布/);
  assert.match(release, /SITE="https:\/\/kegaiisyou\.github\.io\/la-shi"/);
  assert.match(release, /等待 Pages 构建/);
  assert.match(release, /WARN version\.js 尚未返回目标版本/);
  assert.match(release, /main\.\$\{VER\}\.html 未发布/);
  assert.doesNotMatch(release, /^\s*(?:if ! )?\w+=?\(?curl[^\n]*-o \/dev\/null/m);   /* Git Bash 下会 exit 23 误判失败 */
  assert.match(release, /TMP_CHECK="\.release_check\.tmp"/);
});

test('数据库版本同步也禁止路径转换，并拒绝异常 main 路径', () => {
  assert.match(syncMeta, /export MSYS_NO_PATHCONV=1/);
  assert.match(syncMeta, /\[\[ "\$MAIN" == \/\* \]\]/);
  assert.match(syncMeta, /main 路径异常/);
});

test('同步脚本能从本机 Obsidian 凭证文件兜底读取令牌，且密钥不入库', () => {
  assert.match(syncMeta, /Documents.*MyVault.*拉屎大作战-Supabase凭证\.md/s);
  assert.match(syncMeta, /TOKEN_FROM_VAULT/);
  assert.match(syncMeta, /export SUPABASE_ACCESS_TOKEN="\$TOKEN_FROM_VAULT"/);
  assert.doesNotMatch(syncMeta, /sbp_[A-Za-z0-9]{20,}/);
});
