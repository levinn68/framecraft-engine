#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
function copyDir(src, dest) { fs.mkdirSync(dest, { recursive: true }); for (const e of fs.readdirSync(src, { withFileTypes: true })) { const s = path.join(src, e.name), d = path.join(dest, e.name); if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d); } }
export const SUPPORTED_AGENTS = ['claude', 'gemini', 'codex', 'cursor', 'windsurf', 'copilot', 'cline', 'roocode', 'opencode', 'aider', 'continue', 'trae', 'kiro', 'drive-mcp'];
export function installForAgent(agent, { workspaceDir = process.cwd(), homeDir = os.homedir() } = {}) {
  const installed = [], skillSrc = path.join(ENGINE_ROOT, 'plugin', 'skills', 'framecraft-engine');
  const cp = (rel, dest) => { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(path.join(ENGINE_ROOT, rel), dest); installed.push(dest); };
  const actions = {
    claude: () => { copyDir(skillSrc, path.join(homeDir, '.claude', 'skills', 'framecraft-engine')); installed.push(path.join(homeDir, '.claude', 'skills', 'framecraft-engine')); cp('adapters/claude/CLAUDE.md', path.join(workspaceDir, 'CLAUDE.md')); },
    gemini: () => { copyDir(skillSrc, path.join(homeDir, '.gemini', 'skills', 'framecraft-engine')); installed.push(path.join(homeDir, '.gemini', 'skills', 'framecraft-engine')); cp('adapters/gemini/GEMINI.md', path.join(workspaceDir, 'GEMINI.md')); },
    codex: () => { copyDir(skillSrc, path.join(homeDir, '.codex', 'skills', 'framecraft-engine')); installed.push(path.join(homeDir, '.codex', 'skills', 'framecraft-engine')); cp('adapters/codex/AGENTS.override.md', path.join(workspaceDir, 'AGENTS.md')); },
    cursor: () => cp('adapters/cursor/framecraft.mdc', path.join(workspaceDir, '.cursor', 'rules', 'framecraft.mdc')),
    windsurf: () => cp('adapters/windsurf/.windsurfrules', path.join(workspaceDir, '.windsurfrules')),
    copilot: () => cp('adapters/copilot/copilot-instructions.md', path.join(workspaceDir, '.github', 'copilot-instructions.md')),
    cline: () => cp('AGENTS.md', path.join(workspaceDir, '.clinerules', 'framecraft.md')),
    roocode: () => cp('AGENTS.md', path.join(workspaceDir, '.roo', 'rules', 'framecraft.md')),
    opencode: () => { cp('AGENTS.md', path.join(workspaceDir, 'AGENTS.md')); copyDir(skillSrc, path.join(workspaceDir, '.opencode', 'skills', 'framecraft-engine')); installed.push(path.join(workspaceDir, '.opencode', 'skills', 'framecraft-engine')); },
    aider: () => cp('AGENTS.md', path.join(workspaceDir, 'CONVENTIONS.md')),
    continue: () => cp('AGENTS.md', path.join(workspaceDir, '.continue', 'rules', 'framecraft.md')),
    trae: () => cp('AGENTS.md', path.join(workspaceDir, '.trae', 'rules', 'framecraft.md')),
    kiro: () => cp('AGENTS.md', path.join(workspaceDir, '.kiro', 'steering', 'framecraft.md')),
    'drive-mcp': () => { cp('adapters/drive-mcp/manifest.json', path.join(workspaceDir, '.framecraft-drive-mcp.json')); const m = path.join(workspaceDir, '.mcp.json'); fs.writeFileSync(m, JSON.stringify({ mcpServers: { 'framecraft-engine': { command: 'node', args: [path.join(ENGINE_ROOT, 'core', 'mcp', 'server.mjs')] } } }, null, 2) + '\n'); installed.push(m); }
  };
  if (agent === 'all') { for (const k of Object.keys(actions)) actions[k](); }
  else if (actions[agent]) actions[agent]();
  else throw new Error(`Unsupported agent "${agent}".`);
  return installed;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), all = args.includes('--all'), ai = args.indexOf('--agent'), ti = args.indexOf('--target');
  const files = installForAgent(all ? 'all' : args[ai + 1], { workspaceDir: ti !== -1 ? path.resolve(args[ti + 1]) : process.cwd() });
  console.log(`Installed ${files.length} adapter(s).`);
}
