#!/usr/bin/env node
/**
 * Worktree 協作管理器（統一入口）
 * 規範化 git worktree 的建立 / 列出 / 移除，並自動分配 port、登記任務。
 * 詳見 AGENTS.md。請在主倉庫根目錄執行。
 *
 *   node scripts/wt.mjs new <type>/<name> "<任務描述>"
 *   node scripts/wt.mjs list
 *   node scripts/wt.mjs rm  <name|branch>
 */
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const MAIN = process.cwd();
const WT_ROOT = path.resolve(MAIN, '..', 'rune-divination.wt');
const REG = path.join(MAIN, '.worktrees.json');
const BASE_PORT = 8001;
const TYPES = ['feat', 'fix', 'refactor', 'docs', 'chore', 'test'];

const sh = (cmd) => execSync(cmd, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();
const loadReg = () => (existsSync(REG) ? JSON.parse(readFileSync(REG, 'utf8')) : { worktrees: [] });
const saveReg = (r) => writeFileSync(REG, JSON.stringify(r, null, 2) + '\n');
const nextPort = (reg) => { const used = new Set(reg.worktrees.map((w) => w.port)); let p = BASE_PORT; while (used.has(p)) p++; return p; };

const [cmd, arg, ...rest] = process.argv.slice(2);

try {
  if (cmd === 'new') {
    const [type, name] = String(arg || '').split('/');
    if (!type || !name || !TYPES.includes(type)) {
      console.error(`用法: node scripts/wt.mjs new <type>/<name> "<任務>"\n  type ∈ ${TYPES.join(' | ')}`);
      process.exit(2);
    }
    const task = rest.join(' ');
    const dir = path.join(WT_ROOT, `${type}-${name}`);
    const branch = `${type}/${name}`;
    const reg = loadReg();
    if (reg.worktrees.some((w) => w.branch === branch)) { console.error(`分支 ${branch} 已登記，請換名或先 rm。`); process.exit(1); }
    const port = nextPort(reg);
    sh(`git worktree add "${dir}" -b ${branch}`);
    reg.worktrees.push({ branch, dir, port, task, created: new Date().toISOString() });
    saveReg(reg);
    console.log(`✅ worktree 已建立
  分支: ${branch}
  目錄: ${dir}
  端口: ${port}
  任務: ${task || '(未填)'}

下一步:
  cd "${dir}"
  npx serve -l ${port}
  # 驗證: 在主倉庫 node pool-run.mjs <測試.mjs>（goto http://localhost:${port}/）`);
  } else if (cmd === 'list') {
    console.log('— git worktree（權威來源）—');
    console.log(sh('git worktree list'));
    const reg = loadReg();
    if (reg.worktrees.length) {
      console.log('\n— 登記的任務 / 端口 —');
      for (const w of reg.worktrees) console.log(`  [:${w.port}] ${w.branch.padEnd(24)} ${w.task || ''}`);
    } else {
      console.log('\n(尚無登記的 worktree)');
    }
  } else if (cmd === 'rm') {
    const key = String(arg || '');
    const reg = loadReg();
    const w = reg.worktrees.find((w) => w.branch === key || w.branch.endsWith('/' + key) || w.dir.endsWith(key));
    if (!w) { console.error('找不到登記:', key, '\n用 list 查看。'); process.exit(1); }
    sh(`git worktree remove "${w.dir}" --force`);
    try { sh(`git branch -d ${w.branch}`); } catch { console.warn(`（分支 ${w.branch} 未完全合併，保留。需強制刪：git branch -D ${w.branch}）`); }
    reg.worktrees = reg.worktrees.filter((x) => x !== w);
    saveReg(reg);
    console.log(`✅ 已移除 ${w.branch}，端口 :${w.port} 釋放`);
  } else {
    console.log(`Worktree 協作管理器（詳見 AGENTS.md）
  node scripts/wt.mjs new <type>/<name> "<任務>"   建 worktree + 分支 + 分配 port + 登記
  node scripts/wt.mjs list                          看全局：誰在做什麼、用哪個 port
  node scripts/wt.mjs rm  <name|branch>             移除 worktree + 刪分支 + 釋放 port
  type ∈ ${TYPES.join(' | ')}`);
  }
} catch (e) {
  console.error('❌', e.message || e);
  process.exit(1);
}
