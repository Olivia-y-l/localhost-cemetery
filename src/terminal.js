import { formatDate, humanBytes } from './util.js';

const COLORS = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  orange: '\x1b[38;5;208m',
  red: '\x1b[31m',
  violet: '\x1b[35m',
  gray: '\x1b[90m',
};

const STATUS_COLOR = {
  active: 'green',
  dormant: 'yellow',
  missing: 'orange',
  abandoned: 'red',
  unborn: 'violet',
};

function paint(text, color, enabled) {
  return enabled ? `${COLORS[color] || ''}${text}${COLORS.reset}` : text;
}

export function sortProjects(projects, mode = 'age') {
  const copy = [...projects];
  if (mode === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (mode === 'commits') return copy.sort((a, b) => b.commitCount - a.commitCount);
  return copy.sort((a, b) => (b.ageDays ?? 99999) - (a.ageDays ?? 99999));
}

export function formatTerminal(projects, stats, { root, htmlPath, color = process.stdout.isTTY } = {}) {
  const lines = [];
  lines.push(paint('LOCALHOST CEMETERY', 'bold', color));
  lines.push(paint(`root: ${root}`, 'gray', color));
  lines.push('');
  lines.push(
    `${stats.total} repos · ${stats.languages.length} languages · ${stats.totalCommits} commits · ${humanBytes(stats.totalBytes)}`,
  );
  lines.push(
    ['active', 'dormant', 'missing', 'abandoned', 'unborn']
      .map((status) => `${paint(stats.statusCounts[status] || 0, STATUS_COLOR[status], color)} ${status}`)
      .join('  ·  '),
  );
  if (stats.oldest) {
    lines.push(
      `oldest: ${stats.oldest.name} (${formatDate(stats.oldest.firstCommitAt)})  ·  ` +
        `most commits: ${stats.mostCommits?.name || '—'} (${stats.mostCommits?.commitCount || 0})`,
    );
  }
  lines.push('');
  for (const project of projects) {
    const age = project.ageDays == null ? 'unborn' : `${project.ageDays}d`;
    const status = paint(project.statusLabel, STATUS_COLOR[project.status], color);
    const name = project.name.length > 28 ? `${project.name.slice(0, 27)}…` : project.name.padEnd(28);
    const subject = (project.subject || '').slice(0, 50);
    lines.push(`${status}  ${name}  ${age.padStart(7)}  ${String(project.commitCount).padStart(4)} commits  ${project.language.padEnd(11)} ${subject}`);
  }
  if (htmlPath) lines.push('', `HTML: ${htmlPath}`);
  return lines.join('\n');
}
