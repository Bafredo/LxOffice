import specification from '../../../wordprocessor.md?raw';

export interface SpecCommand {
  title: string;
  detail: string;
  section: number;
  group: string;
}

export const sectionTabs: Record<number, string[]> = {
  1: ['file', 'home', 'draw', 'help'],
  2: ['home'],
  3: ['home'],
  4: ['layout', 'design'],
  5: ['insert', 'header-footer'],
  6: ['insert', 'table-design', 'table-layout'],
  7: ['insert', 'picture-format', 'shape-format', 'chart-design'],
  8: ['insert', 'equation-tools'],
  9: ['references'],
  10: ['review'],
  11: ['review'],
  12: ['mailings'],
  13: ['developer'],
  14: ['file'],
  15: ['view', 'help'],
};

const clean = (value: string) => value
  .replace(/\*\*/g, '')
  .replace(/`/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/<[^>]+>/g, '')
  .trim();

const commands: SpecCommand[] = [];
let section = 0;
let group = '';

for (const line of specification.split('\n')) {
  const sectionMatch = line.match(/^## (\d+)\. (.+)/);
  if (sectionMatch) {
    section = Number(sectionMatch[1]);
    group = clean(sectionMatch[2]);
    continue;
  }

  const groupMatch = line.match(/^### \d+\.\d+ (.+)/);
  if (groupMatch) {
    group = clean(groupMatch[1]);
    continue;
  }

  if (!section || !sectionTabs[section]) continue;

  const bullet = line.match(/^\s*- (.+)/);
  const format = section === 14 ? line.match(/^\| \*\*(`[^`]+`)\*\* \| ([^|]+) \| (.+) \|$/) : null;
  if (format) {
    commands.push({ title: clean(`${format[1]} — ${format[2]}`), detail: clean(format[3]), section, group: 'File formats' });
  } else if (bullet) {
    const detail = clean(bullet[1]);
    const title = detail.split(/:| — /, 1)[0].replace(/[.:]$/, '').trim();
    if (title) commands.push({ title, detail, section, group });
  }
}

const drawCommands: SpecCommand[] = [
  'Pens', 'Highlighter', 'Lasso Select', 'Eraser', 'Ink to Shape', 'Ink to Math',
].map((title) => ({ title, detail: `${title} — Draw / Ink tools from the ribbon specification.`, section: 1, group: 'Drawing Tools' }));

export const specCommands = [...commands, ...drawCommands];

export const commandsForTab = (tab: string) => {
  if (tab === 'draw') return drawCommands;
  const pool = specCommands.filter((command) => sectionTabs[command.section]?.includes(tab));
  if (tab === 'table-design') return pool.filter((command) => /Styling|Shading/.test(command.group));
  if (tab === 'table-layout') return pool.filter((command) => !/Styling|Shading/.test(command.group));
  if (tab === 'picture-format') return pool.filter((command) => /Picture|Wrapping/.test(command.group));
  if (tab === 'shape-format') return pool.filter((command) => /Shapes|Wrapping/.test(command.group));
  if (tab === 'chart-design') return pool.filter((command) => /Charts/.test(command.group));
  if (tab === 'header-footer') return pool.filter((command) => command.section === 5);
  if (tab === 'equation-tools') return pool.filter((command) => command.section === 8);
  return pool;
};
