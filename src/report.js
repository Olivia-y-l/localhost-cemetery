import { readFileSync } from 'node:fs';
import { escapeHtml, formatDate, formatYear, humanBytes } from './util.js';
import { STATUS, STATUS_ORDER } from './classify.js';

const ASSET_DIR = new URL('./report-assets/', import.meta.url);
function mimeFor(name) {
  if (name.endsWith('.jpg')) return 'image/jpeg';
  if (name.endsWith('.webp')) return 'image/webp';
  if (name.endsWith('.woff2')) return 'font/woff2';
  return 'application/octet-stream';
}

const assetCache = new Map();

function asset(name) {
  if (!assetCache.has(name)) {
    const body = readFileSync(new URL(name, ASSET_DIR)).toString('base64');
    assetCache.set(name, `data:${mimeFor(name)};base64,${body}`);
  }
  return assetCache.get(name);
}

const HERO_URI = asset('hero.jpg');
const MAP_URI = asset('map.jpg');
const GHOST_URI = asset('ghost.webp');
const CAT_URI = asset('cat.webp');
const FONT_URI = asset('pixel.woff2');

const TOMB_KEYS = ['js', 'ts', 'python', 'java', 'cpp', 'cross', 'skull', 'vue', 'github', 'php', 'react'];
const TOMB_CSS = TOMB_KEYS
  .map((key) => `.tomb-${key}{background-image:url("${asset(`tomb-${key}.webp`)}")}`)
  .join('\n');

const ICON_FILES = {
  'icon-chart': 'ui-chart.webp',
  'icon-calendar': 'ui-calendar.webp',
  'icon-trophy': 'ui-trophy.webp',
  'icon-star': 'ui-star.webp',
  'icon-book': 'ui-book.webp',
  'icon-folder': 'ui-folder.webp',
  'tl-tree': 'tl-tree.webp',
  'tl-chart': 'tl-chart.webp',
  'tl-sleep': 'tl-sleep.webp',
  'tl-portal': 'tl-portal.webp',
  'tl-tomb': 'tomb-cross.webp',
  'ach-ghost': 'ghost.webp',
  'medal-gold': 'medal-gold.webp',
  'medal-silver': 'medal-silver.webp',
  'medal-purple': 'medal-purple.webp',
  'badge-blue': 'badge-blue.webp',
  'badge-trophy': 'badge-trophy.webp',
};
const ICON_CSS = Object.entries(ICON_FILES)
  .map(([key, file]) => `.${key}{background-image:url("${asset(file)}")}`)
  .join('\n');

const STONE_BY_LANGUAGE = {
  JavaScript: 'js',
  TypeScript: 'ts',
  Python: 'python',
  Java: 'java',
  Kotlin: 'java',
  Scala: 'java',
  C: 'cpp',
  'C++': 'cpp',
  'C#': 'cpp',
  Rust: 'cpp',
  Go: 'cpp',
  Vue: 'vue',
  Ruby: 'cross',
  HTML: 'cross',
  CSS: 'cross',
  SCSS: 'cross',
  Shell: 'cross',
  PHP: 'php',
  Swift: 'cross',
  Dart: 'cross',
  Unknown: 'skull',
};

const STATUS_META = {
  active: { label: '活跃', color: '#6fe0a0' },
  dormant: { label: '休眠', color: '#f4c84e' },
  missing: { label: '失联', color: '#f39a4f' },
  abandoned: { label: '入土', color: '#e76262' },
  unborn: { label: '未出生', color: '#8b8aa8' },
};

const LANG_COLORS = ['#62c8ff', '#f4c84e', '#6fe0a0', '#b79bff', '#ff8fa8', '#8b8aa8'];
const NUMBER = new Intl.NumberFormat('zh-CN');
const COMPACT = new Intl.NumberFormat('zh-CN', { notation: 'compact', maximumFractionDigits: 1 });

function number(value) {
  return NUMBER.format(Math.round(Number(value) || 0));
}

function compact(value) {
  return COMPACT.format(Math.round(Number(value) || 0));
}

function percent(value, total) {
  return total ? `${((Number(value) / total) * 100).toFixed(1)}%` : '0%';
}

function stoneFor(project) {
  return STONE_BY_LANGUAGE[project.language] || 'cross';
}

function statusClass(project) {
  return STATUS_META[project.status] ? project.status : 'unborn';
}

function statusBadge(project) {
  return `<span class="status status-${statusClass(project)}">${escapeHtml(project.statusLabel || STATUS_META[statusClass(project)].label)}</span>`;
}

function formatDateTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function card(project) {
  const language = project.language || 'Unknown';
  const range =
    project.firstCommitAt && project.lastCommitAt
      ? `${formatYear(project.firstCommitAt)} — ${formatYear(project.lastCommitAt)}`
      : '尚未出生';
  const age = project.ageDays == null ? '还没有提交' : `${number(project.ageDays)} 天未更新`;
  const loc = project.loc ? `${project.locEstimated ? '~' : ''}${compact(project.loc)} 行` : '无源码';
  return `<article class="project-card status-${statusClass(project)}" data-name="${escapeHtml(`${project.name} ${project.path}`.toLowerCase())}" data-status="${escapeHtml(project.status)}" data-language="${escapeHtml(language)}" data-age="${project.ageDays ?? 9999}" data-commits="${Number(project.commitCount) || 0}" data-name-sort="${escapeHtml(project.name.toLowerCase())}">
    <span class="project-stone tomb-${stoneFor(project)}" aria-hidden="true"></span>
    <div class="project-main">
      <div class="project-head"><h3>${escapeHtml(project.name)}</h3>${statusBadge(project)}</div>
      <p class="project-sub">${escapeHtml(project.subject || '没有留下最后一条留言。')}</p>
      <div class="project-facts"><span>${escapeHtml(language)}</span><span>${number(project.commitCount)} commits</span><span>${loc}</span><span>${escapeHtml(age)}</span></div>
      <div class="project-foot"><span>${escapeHtml(range)}</span><span>${escapeHtml(humanBytes(project.sizeBytes))}</span></div>
      <code class="project-path" title="${escapeHtml(project.path)}">${escapeHtml(project.path)}</code>
    </div>
  </article>`;
}

function donutData(stats) {
  const rows = stats.languages.slice(0, 5);
  const shown = rows.reduce((sum, item) => sum + item.count, 0);
  const other = Math.max(0, stats.total - shown);
  const groups = rows.map((item, index) => ({
    ...item,
    color: LANG_COLORS[index % LANG_COLORS.length],
  }));
  if (other > 0) groups.push({ name: '其他', count: other, color: LANG_COLORS[5] });
  if (!groups.length) groups.push({ name: '暂无', count: 1, color: '#3c3270', empty: true });
  const total = groups.reduce((sum, item) => sum + item.count, 0) || 1;
  let cursor = 0;
  const stops = groups.map((item) => {
    const from = (cursor / total) * 360;
    cursor += item.count;
    const to = (cursor / total) * 360;
    return `${item.color} ${from.toFixed(2)}deg ${to.toFixed(2)}deg`;
  });
  return { groups, gradient: `conic-gradient(${stops.join(',')})` };
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function heatmapData(projects, generatedAt) {
  const base = new Date(generatedAt);
  const months = [];
  for (let offset = 11; offset >= 0; offset -= 1) {
    const date = new Date(base.getFullYear(), base.getMonth() - offset, 1);
    const key = monthKey(date);
    const count = projects.reduce((sum, project) => sum + Number(project.activity?.[key] || 0), 0);
    months.push({ key, label: date.getMonth() + 1, count });
  }
  const max = Math.max(1, ...months.map((item) => item.count));
  for (const month of months) {
    month.level = month.count === 0 ? 0 : Math.max(1, Math.ceil((month.count / max) * 4));
  }
  return { months, total: months.reduce((sum, item) => sum + item.count, 0) };
}

function statCard(key, label, count, total, hint) {
  const meta = STATUS_META[key] || { color: '#ffe08a' };
  return `<div class="stat-card stat-${key}" style="--stat-color:${meta.color}">
    <span class="stat-tomb tomb-cross" aria-hidden="true"></span>
    <div class="stat-copy"><strong>${number(count)}</strong><span>${escapeHtml(label)}</span><em>${escapeHtml(hint || percent(count, total))}</em></div>
  </div>`;
}

function mapHtml(projects) {
  const shown = projects.slice(0, 20);
  if (!shown.length) return '<div class="map-empty">还没有墓碑。</div>';
  return shown
    .map((project, index) => {
      const col = index % 5;
      const row = Math.floor(index / 5);
      const jitter = ((project.name.length * 7 + index * 13) % 7) - 3;
      const left = 13 + col * 18 + jitter;
      const top = 28 + row * 17 + (index % 3) * 2;
      const tilt = ((project.name.length + index) % 7) - 3;
      return `<span class="map-tomb tomb-${stoneFor(project)} status-${statusClass(project)}" style="left:${left}%;top:${top}%;--tilt:${tilt}deg" title="${escapeHtml(project.name)}"></span>`;
    })
    .join('');
}

function timelineHtml(projects, stats, generatedAt) {
  const dormant = projects
    .filter((project) => ['dormant', 'missing', 'abandoned'].includes(project.status))
    .sort((a, b) => (a.lastCommitAt || 0) - (b.lastCommitAt || 0))[0];
  const items = [
    ['tl-tree', '新建项目', stats.oldest?.name || '—', stats.oldest ? formatDate(stats.oldest.firstCommitAt) : '—'],
    ['tl-chart', '开发高峰', stats.mostCommits?.name || '—', stats.mostCommits ? `${number(stats.mostCommits.commitCount)} 次提交` : '—'],
    ['tl-sleep', '进入休眠', dormant?.name || '—', dormant?.lastCommitAt ? formatDate(dormant.lastCommitAt) : '—'],
    ['tl-tomb', '最后提交', stats.newest?.name || '—', stats.newest ? formatDate(stats.newest.lastCommitAt) : '—'],
    ['tl-portal', '重新发现', '本次扫描', formatDate(generatedAt)],
  ];
  return items
    .map(
      ([icon, label, name, date]) => `<div class="timeline-item"><span class="timeline-icon ${icon}" aria-hidden="true"></span><strong>${escapeHtml(label)}</strong><span>${escapeHtml(name)}</span><em>${escapeHtml(date)}</em></div>`,
    )
    .join('');
}

function achievements(stats) {
  return [
    { icon: 'medal-gold', name: '开发之王', desc: '累计提交 1000+', unlocked: stats.totalCommits >= 1000 },
    { icon: 'badge-blue', name: '项目守护者', desc: '管理 5 个以上项目', unlocked: stats.total >= 5 },
    { icon: 'ach-ghost', name: '墓园探索者', desc: '重新发现被遗忘的项目', unlocked: stats.total > 0 },
    { icon: 'badge-trophy', name: '年度开发者', desc: '完成年度项目报告', unlocked: true },
  ]
    .map(
      (item) => `<div class="achievement ${item.unlocked ? 'unlocked' : 'locked'}"><span class="achievement-icon ${item.icon}" aria-hidden="true"></span><strong>${item.name}</strong><span>${item.desc}</span></div>`,
    )
    .join('');
}

export function renderHtml(projects, stats, { root, generatedAt = new Date(), title = 'LOCALHOST CEMETERY' } = {}) {
  const total = stats.total || 0;
  const counts = stats.statusCounts || {};
  const totalLoc = projects.reduce((sum, project) => sum + Number(project.loc || 0), 0);
  const topProjects = [...projects].sort((a, b) => b.commitCount - a.commitCount).slice(0, 3);
  const donut = donutData(stats);
  const heat = heatmapData(projects, generatedAt);
  const displayTitle = title === 'LOCALHOST CEMETERY' ? 'Localhost Cemetery' : title;
  const filters = [
    ['all', '全部', stats.total],
    ...STATUS_ORDER.map((status) => [status, STATUS[status].label, counts[status] || 0]),
  ];
  const yearLine = `${formatYear(generatedAt)} 年，这片墓园登记了 ${number(total)} 个项目；其中 ${number(stats.asleep)} 个已经安静下来。${
    stats.oldest ? `最早的一块墓碑属于「${stats.oldest.name}」，始于 ${formatDate(stats.oldest.firstCommitAt)}。` : ''
  }`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)} · 年度项目墓园报告</title>
<style>
@font-face{font-family:"Fusion Pixel";src:url("${FONT_URI}") format("woff2");font-style:normal;font-weight:400;font-display:swap}
:root{
  --bg:#160f3f;--bg2:#21174e;--panel:#2a1d62;--panel2:#332570;--line:#59489a;
  --ink:#fff7ec;--muted:#c7b9e7;--dim:#9285b8;--gold:#ffd36e;
  --green:#6fe0a0;--yellow:#f4c84e;--orange:#f39a4f;--red:#e76262;--violet:#a78bfa;
}
*{box-sizing:border-box}
[hidden]{display:none!important}
html{scroll-behavior:smooth}
body{margin:0;min-height:100vh;color:var(--ink);font-family:"Fusion Pixel","Microsoft YaHei",monospace;font-size:12px;background:radial-gradient(900px 520px at 70% -10%,#3d2a82 0,transparent 65%),radial-gradient(700px 500px at 0 100%,#26204f 0,transparent 65%),var(--bg)}
body::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.38;background-image:radial-gradient(#9e8ce0 1px,transparent 1px);background-size:24px 24px;mask-image:linear-gradient(180deg,#000,transparent 84%)}
a{color:var(--gold);text-decoration:none}
.wrap{position:relative;z-index:1;width:min(1536px,100%);margin:0 auto;padding:18px 22px 28px}
.hero{position:relative;min-height:268px;overflow:hidden;border:2px solid #604da8;border-radius:18px;background:url("${HERO_URI}") center/cover;isolation:isolate}
.hero::after{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(180deg,rgba(14,8,40,.12),rgba(22,13,54,.7) 58%,var(--bg)),linear-gradient(90deg,rgba(18,10,45,.45),transparent 28%,transparent 72%,rgba(18,10,45,.45))}
.hero-inner{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:268px;padding:22px;text-align:center}
.hero-ghost{width:50px;height:58px;background:url("${GHOST_URI}") center/contain no-repeat;filter:drop-shadow(0 0 9px rgba(186,220,255,.55))}
.hero h1{margin:8px 0 0;font-size:clamp(28px,4vw,44px);line-height:1;letter-spacing:.02em;font-weight:400;text-shadow:0 3px 0 #291b5c,0 0 18px rgba(255,211,110,.24)}
.hero h2{margin:8px 0 12px;font-size:clamp(18px,2.3vw,28px);line-height:1;letter-spacing:.08em;color:#ffe8ad;font-weight:400;text-shadow:0 2px 0 #291b5c}
.callout{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border:1px solid rgba(255,211,110,.34);border-radius:999px;background:rgba(26,16,61,.62);color:#e5d6ff;font-size:11px;backdrop-filter:blur(4px)}
.hero-cat{position:absolute;z-index:2;right:28px;bottom:5px;width:108px;height:auto;filter:drop-shadow(0 5px 0 rgba(8,4,20,.4))}
.hero-meta{position:absolute;z-index:2;right:20px;top:16px;color:#c6b7e6;font-size:10px;line-height:1.7;text-align:right}
.stats{position:relative;z-index:2;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:12px}
.stat-card{display:flex;align-items:center;gap:11px;min-height:74px;padding:10px 13px;border:1px solid var(--line);border-radius:14px;background:linear-gradient(180deg,rgba(57,40,119,.88),rgba(33,23,75,.9));box-shadow:inset 0 2px 0 rgba(255,255,255,.05),0 3px 0 rgba(5,3,15,.2)}
.stat-tomb{width:34px;height:40px;flex:none;background-size:contain;background-repeat:no-repeat;background-position:center;filter:hue-rotate(100deg) saturate(1.5) drop-shadow(0 0 7px var(--stat-color))}
.stat-dormant .stat-tomb{filter:hue-rotate(24deg) saturate(1.6) drop-shadow(0 0 7px var(--stat-color))}
.stat-missing .stat-tomb{filter:hue-rotate(-18deg) saturate(1.7) drop-shadow(0 0 7px var(--stat-color))}
.stat-abandoned .stat-tomb{filter:hue-rotate(-75deg) saturate(1.5) drop-shadow(0 0 7px var(--stat-color))}
.stat-all .stat-tomb{filter:hue-rotate(0deg) saturate(1.2) drop-shadow(0 0 7px #b79bff)}
.stat-copy{display:flex;flex-direction:column;min-width:0}
.stat-copy strong{font-size:25px;line-height:1;font-weight:400}
.stat-copy span{margin-top:4px;color:var(--muted);font-size:12px;white-space:nowrap}
.stat-copy em{margin-top:3px;color:var(--stat-color);font-style:normal;font-size:11px}
.yearline{margin:12px 0 0;padding:10px 14px;border:1px solid #584698;border-radius:12px;background:rgba(43,29,94,.55);color:#d2c5ed;font-size:12px;line-height:1.6}
.dashboard{display:grid;grid-template-columns:1.3fr .9fr 1.15fr;gap:12px;margin-top:12px}
.card{border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(44,30,98,.92),rgba(27,18,66,.95));box-shadow:inset 0 2px 0 rgba(255,255,255,.04)}
.card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 13px 8px;color:#f5e9c2;font-size:13px}
.card-head span:first-child{display:flex;align-items:center;gap:7px}
.card-head .icon{width:23px;height:23px;flex:none;background-size:contain;background-repeat:no-repeat;background-position:center;filter:drop-shadow(0 2px 0 rgba(8,4,20,.35))}
.card-head a{padding:4px 8px;border:1px solid #64519e;border-radius:7px;color:#cbbaf1;font-size:9px}
.card-body{padding:0 13px 12px}
.map-card{min-width:0}
.map{position:relative;overflow:hidden;min-height:238px;border:1px solid #51418f;border-radius:11px;background:url("${MAP_URI}") center/cover}
.map::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(28,15,73,.08),rgba(26,15,65,.34)),radial-gradient(ellipse at 50% 50%,transparent 45%,rgba(20,10,49,.28))}
.map-tomb{position:absolute;z-index:3;width:38px;height:45px;transform:translate(-50%,-50%) rotate(var(--tilt,0deg));background-size:contain;background-repeat:no-repeat;background-position:center;filter:drop-shadow(0 3px 0 rgba(8,4,20,.55));transition:transform .16s ease}
.map-tomb:hover{transform:translate(-50%,-58%) rotate(var(--tilt,0deg)) scale(1.12);z-index:8}
.map-tomb.status-active{filter:drop-shadow(0 0 5px rgba(111,224,160,.72)) drop-shadow(0 3px 0 rgba(8,4,20,.5))}
.map-tomb.status-dormant{filter:drop-shadow(0 0 5px rgba(244,200,78,.5)) drop-shadow(0 3px 0 rgba(8,4,20,.5))}
.map-tomb.status-missing{filter:drop-shadow(0 0 5px rgba(243,154,79,.55)) drop-shadow(0 3px 0 rgba(8,4,20,.5))}
.map-tomb.status-abandoned{filter:drop-shadow(0 0 5px rgba(231,98,98,.55)) drop-shadow(0 3px 0 rgba(8,4,20,.5))}
.map-empty{display:grid;place-items:center;min-height:238px;color:var(--dim)}
.map-ghost{position:absolute;z-index:4;right:13%;top:17%;width:44px;height:52px;background:url("${GHOST_URI}") center/contain no-repeat;opacity:.75;filter:drop-shadow(0 0 7px #8ed8ff)}
.map-cat{position:absolute;z-index:4;left:6%;bottom:4%;width:62px;height:84px;background:url("${CAT_URI}") center/contain no-repeat;filter:drop-shadow(0 3px 0 rgba(8,4,20,.4))}
.language-body{display:flex;align-items:center;gap:15px;min-height:238px}
.donut{position:relative;flex:none;width:150px;height:150px;border-radius:50%;background:var(--donut);box-shadow:0 0 25px rgba(102,78,190,.22)}
.donut::after{content:"";position:absolute;inset:11px;border-radius:50%;background:#25185a;box-shadow:inset 0 2px 0 rgba(255,255,255,.08)}
.donut-center{position:absolute;z-index:2;inset:0;display:grid;place-content:center;text-align:center}
.donut-center strong{font-size:27px;line-height:1;font-weight:400}
.donut-center span{display:block;margin-top:4px;color:var(--dim);font-size:9px}
.legend{display:flex;flex-direction:column;gap:9px;min-width:0}
.legend-row{display:grid;grid-template-columns:9px minmax(0,1fr) auto;align-items:center;gap:7px;font-size:11px;color:var(--muted)}
.legend-dot{width:9px;height:9px;border-radius:3px;background:var(--dot)}
.legend-row b{color:var(--ink);font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.legend-row em{color:var(--dim);font-style:normal}
.heat-body{min-height:238px}
.heat-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px;margin-top:4px}
.heat-cell{aspect-ratio:1;min-height:18px;border-radius:4px;background:#33276a;border:1px solid rgba(255,255,255,.04)}
.heat-cell.level-1{background:#51418f}.heat-cell.level-2{background:#765ec0}.heat-cell.level-3{background:#9d7cf0}.heat-cell.level-4{background:#cbb8ff;box-shadow:0 0 10px rgba(203,184,255,.45)}
.heat-labels{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px;margin-top:5px;color:var(--dim);font-size:8px;text-align:center}
.heat-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:13px;color:var(--dim);font-size:9px;flex-wrap:wrap}
.heat-legend{display:flex;align-items:center;gap:3px}
.heat-legend i{display:block;width:10px;height:10px;border-radius:2px;background:#33276a}
.heat-legend i:nth-child(2){background:#51418f}.heat-legend i:nth-child(3){background:#765ec0}.heat-legend i:nth-child(4){background:#9d7cf0}.heat-legend i:nth-child(5){background:#cbb8ff}
.heat-summary{margin-top:10px;padding:8px 9px;border:1px solid #4d3d87;border-radius:8px;background:rgba(18,10,49,.3);color:#cfc0ed;font-size:9px;line-height:1.5}
.bottom{display:grid;grid-template-columns:.9fr 1.3fr 1fr;gap:12px;margin-top:12px}
.top-list{display:flex;flex-direction:column;gap:7px}
.top-row{display:grid;grid-template-columns:22px minmax(0,1fr) auto;align-items:center;gap:8px;padding:8px 9px;border:1px solid #4a3a85;border-radius:9px;background:rgba(18,10,49,.28)}
.top-medal{display:block;width:22px;height:22px;background-size:contain;background-repeat:no-repeat;background-position:center;filter:drop-shadow(0 2px 0 rgba(8,4,20,.3))}
.top-row strong{display:block;font-weight:400;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.top-row span{display:block;margin-top:3px;color:var(--dim);font-size:9px}
.top-count{text-align:right;color:var(--gold);font-size:10px}
.timeline{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding-top:2px;overflow-x:auto}
.timeline::before{content:"";position:absolute;top:24px;left:9%;right:9%;height:3px;background:linear-gradient(90deg,#79e3a4,#6fc8ff,#f4c84e,#b79bff,#7be0d1);opacity:.78}
.timeline-item{position:relative;z-index:1;min-width:78px;padding:0 5px;text-align:center}
.timeline-icon{position:relative;z-index:2;display:block;width:48px;height:48px;margin:0 auto 7px;background-size:contain;background-repeat:no-repeat;background-position:center;filter:drop-shadow(0 3px 0 rgba(8,4,20,.32))}
.timeline-item strong{display:block;color:#f1e2b7;font-size:10px;font-weight:400;white-space:nowrap}
.timeline-item span{display:block;margin-top:4px;color:var(--muted);font-size:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.timeline-item em{display:block;margin-top:3px;color:var(--dim);font-size:8px;font-style:normal}
.achievements{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center}
.achievement{position:relative;padding:9px 4px;border:1px solid #4d3d87;border-radius:10px;background:rgba(18,10,49,.28)}
.achievement-icon{display:block;width:38px;height:38px;margin:0 auto 6px;background-size:contain;background-repeat:no-repeat;background-position:center;filter:drop-shadow(0 0 5px rgba(255,211,110,.2))}
.achievement strong{display:block;color:#f2dfaa;font-size:9px;font-weight:400;line-height:1.3}
.achievement span:last-child{display:block;margin-top:3px;color:var(--dim);font-size:8px;line-height:1.3}
.achievement.unlocked{border-color:#8b68dc;background:linear-gradient(180deg,rgba(75,48,145,.52),rgba(35,22,79,.5));box-shadow:0 0 13px rgba(151,112,255,.12)}
.achievement.unlocked .achievement-icon{filter:drop-shadow(0 0 6px rgba(255,211,110,.45))}
.achievement.locked{opacity:.42}
.achievement.locked .achievement-icon{filter:grayscale(1)}
.projects-section{margin-top:18px;padding-top:2px}
.section-title{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:11px}
.section-title h2{margin:0;font-size:20px;font-weight:400;color:#ffe8ad}
.section-title p{margin:0;color:var(--dim);font-size:9px}
.toolbar{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap;margin-bottom:12px}
.filters{display:flex;gap:5px;flex-wrap:wrap}
.filter{padding:6px 10px;border:1px solid #55458e;border-radius:999px;background:rgba(39,26,90,.65);color:var(--muted);font:inherit;font-size:9px;cursor:pointer}
.filter:hover{border-color:#8a72d8;color:var(--ink)}
.filter.active{border-color:#bda7ff;background:#6f4bd1;color:#fff;box-shadow:0 2px 0 #34206d}
.tools{display:flex;gap:6px}
.tools input,.tools select{padding:7px 9px;border:1px solid #55458e;border-radius:8px;background:#211650;color:var(--ink);font:inherit;font-size:9px;outline:none}
.tools input:focus,.tools select:focus{border-color:var(--gold)}
.project-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.project-card{display:grid;grid-template-columns:44px minmax(0,1fr);gap:9px;padding:10px;border:1px solid #4a3a85;border-radius:11px;background:linear-gradient(180deg,rgba(44,30,98,.82),rgba(27,18,66,.9))}
.project-card:hover{border-color:#8a72d8}
.project-stone{width:40px;height:47px;background-size:contain;background-repeat:no-repeat;background-position:center;filter:drop-shadow(0 3px 0 rgba(5,3,15,.35))}
.project-head{display:flex;align-items:center;justify-content:space-between;gap:6px}
.project-head h3{margin:0;font-size:13px;font-weight:400;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.status{display:inline-flex;align-items:center;gap:4px;flex:none;padding:2px 6px;border-radius:999px;background:var(--status);color:#171220;font-size:8px}
.status::before{content:"";width:4px;height:4px;border-radius:50%;background:#171220}
.status-active{--status:var(--green)}.status-dormant{--status:var(--yellow)}.status-missing{--status:var(--orange)}.status-abandoned{--status:var(--red)}.status-unborn{--status:#8b8aa8}
.project-sub{margin:4px 0 5px;color:var(--muted);font-size:10px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.project-facts{display:flex;gap:7px;flex-wrap:wrap;color:var(--dim);font-size:9px}
.project-facts span+span::before{content:"·";margin-right:7px;color:#655399}
.project-foot{display:flex;justify-content:space-between;gap:8px;margin-top:5px;color:#8f80b7;font-size:8px}
.project-path{display:block;margin-top:6px;padding:3px 5px;border:1px solid #39306c;border-radius:4px;background:rgba(12,7,31,.32);color:#897ba8;font-size:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.empty{padding:28px;text-align:center;border:1px dashed #55458e;border-radius:11px;color:var(--dim)}
footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:20px;padding-top:12px;border-top:1px solid #3d306e;color:var(--dim);font-size:9px}
footer strong{color:#c5b3e9;font-weight:400}
.quote{text-align:center;margin-top:18px;color:#a694d1;font-size:10px}
${TOMB_CSS}
${ICON_CSS}
@media(max-width:1180px){.dashboard{grid-template-columns:1fr 1fr}.map-card{grid-column:1/-1}.bottom{grid-template-columns:1fr 1fr}.achievements-card{grid-column:1/-1}.project-grid{grid-template-columns:1fr 1fr}}
@media(max-width:800px){.stats{grid-template-columns:repeat(2,1fr)}.dashboard,.bottom{grid-template-columns:1fr}.language-body{justify-content:center}.hero-cat{width:74px;right:12px}.hero-meta{display:none}.project-grid{grid-template-columns:1fr}.tools{width:100%}.tools input{flex:1}.hero{min-height:230px}.hero-inner{min-height:230px}}
@media print{body{background:#fff;color:#111}.tools,.filters,footer,.hero-meta{display:none}.project-card{break-inside:avoid}.card,.stat-card{background:#fff;border-color:#aaa;box-shadow:none}}
</style>
</head>
<body>
<div class="wrap">
  <header class="hero">
    <div class="hero-meta">READ-ONLY SCAN<br>${escapeHtml(root)}<br>${escapeHtml(formatDateTime(generatedAt))}</div>
    <img class="hero-cat" src="${CAT_URI}" alt="" aria-hidden="true" />
    <div class="hero-inner">
      <span class="hero-ghost" aria-hidden="true"></span>
      <h1>${escapeHtml(displayTitle)}</h1>
      <h2>年度项目墓园报告</h2>
      <span class="callout">报告生成时间：${escapeHtml(formatDateTime(generatedAt))}</span>
    </div>
  </header>

  <section class="stats" aria-label="项目统计">
    ${statCard('all', '项目总数', total, total, '本地仓库')}
    ${statCard('active', '活跃项目', counts.active || 0, total)}
    ${statCard('dormant', '休眠项目', counts.dormant || 0, total)}
    ${statCard('missing', '失联项目', counts.missing || 0, total)}
    ${statCard('abandoned', '入土项目', counts.abandoned || 0, total)}
  </section>

  <p class="yearline">${escapeHtml(yearLine)}</p>

  <section class="dashboard">
    <article class="card map-card">
      <div class="card-head"><span><span class="icon icon-folder" aria-hidden="true"></span>墓园总览</span><a href="#projects">查看完整地图 →</a></div>
      <div class="card-body"><div class="map">${mapHtml(projects)}<span class="map-ghost" aria-hidden="true"></span><span class="map-cat" aria-hidden="true"></span></div></div>
    </article>

    <article class="card">
      <div class="card-head"><span><span class="icon icon-chart" aria-hidden="true"></span>编程语言分布</span></div>
      <div class="card-body language-body">
        <div class="donut" style="--donut:${donut.gradient}"><div class="donut-center"><strong>${number(total)}</strong><span>项目</span></div></div>
        <div class="legend">
          ${donut.groups.map((item) => `<div class="legend-row" style="--dot:${item.color}"><i class="legend-dot"></i><b>${escapeHtml(item.name)}</b><em>${percent(item.count, total)}</em></div>`).join('')}
        </div>
      </div>
    </article>

    <article class="card">
      <div class="card-head"><span><span class="icon icon-calendar" aria-hidden="true"></span>项目活跃度热力图</span></div>
      <div class="card-body heat-body">
        <div class="heat-grid">${heat.months.map((month) => `<span class="heat-cell level-${month.level}" title="${escapeHtml(month.key)} · ${number(month.count)} 次提交"></span>`).join('')}</div>
        <div class="heat-labels">${heat.months.map((month) => `<span>${month.label}月</span>`).join('')}</div>
        <div class="heat-summary">最近 12 个月共提交 ${number(heat.total)} 次，项目累计 ${number(stats.totalCommits)} 次提交${totalLoc ? `，约 ${compact(totalLoc)} 行代码` : ''}。</div>
        <div class="heat-foot"><span>提交越多，颜色越亮</span><span class="heat-legend"><i></i><i></i><i></i><i></i><i></i></span></div>
      </div>
    </article>
  </section>

  <section class="bottom">
    <article class="card">
      <div class="card-head"><span><span class="icon icon-trophy" aria-hidden="true"></span>最活跃项目 TOP 3</span></div>
      <div class="card-body top-list">
        ${topProjects.length ? topProjects.map((project, index) => `<div class="top-row"><span class="top-medal ${['medal-gold', 'medal-silver', 'medal-purple'][index]}" aria-hidden="true"></span><div><strong>${escapeHtml(project.name)}</strong><span>${escapeHtml(project.language || 'Unknown')} · ${escapeHtml(project.statusLabel || '')}</span></div><span class="top-count">${number(project.commitCount)} 次<br>${compact(project.loc || 0)} 行</span></div>`).join('') : '<div class="empty">还没有足够的数据。</div>'}
      </div>
    </article>

    <article class="card">
      <div class="card-head"><span><span class="icon icon-book" aria-hidden="true"></span>项目生命时间线</span></div>
      <div class="card-body"><div class="timeline">${timelineHtml(projects, stats, generatedAt)}</div></div>
    </article>

    <article class="card achievements-card">
      <div class="card-head"><span><span class="icon icon-star" aria-hidden="true"></span>成就收藏</span></div>
      <div class="card-body"><div class="achievements">${achievements(stats)}</div></div>
    </article>
  </section>

  <section class="projects-section" id="projects">
    <div class="section-title"><div><h2>全部项目档案</h2><p>只读扫描 · ${number(total)} 个仓库 · 不会删除或修改任何文件</p></div></div>
    <div class="toolbar">
      <div class="filters" role="tablist" aria-label="按状态筛选">
        ${filters.map(([key, label, count], index) => `<button class="filter${index === 0 ? ' active' : ''}" data-status="${key}" type="button">${label} <span>${number(count)}</span></button>`).join('')}
      </div>
      <div class="tools"><input id="search" type="search" placeholder="搜索项目 / 路径 / 语言" aria-label="搜索" /><select id="sort" aria-label="排序"><option value="age">最久未更新</option><option value="commits">提交最多</option><option value="name">项目名</option></select></div>
    </div>
    <main id="grid" class="project-grid">${projects.map(card).join('')}</main>
    <div id="empty" class="empty" hidden>没有符合筛选条件的项目。它们可能还活着。</div>
  </section>

  <div class="quote">—— 你的项目，值得被记住 ——</div>
  <footer><span>只读扫描 · 不删除文件 · ${escapeHtml(formatDate(generatedAt))}</span><span><strong>LOCALHOST CEMETERY</strong> · <a href="https://github.com/Olivia-y-l/localhost-cemetery">github.com/Olivia-y-l/localhost-cemetery</a></span></footer>
</div>
<script>
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project-card'));
  var grid = document.getElementById('grid');
  var search = document.getElementById('search');
  var sort = document.getElementById('sort');
  var empty = document.getElementById('empty');
  var active = 'all';
  function apply() {
    var query = (search.value || '').toLowerCase().trim();
    var visible = 0;
    cards.forEach(function (card) {
      var okStatus = active === 'all' || card.dataset.status === active;
      var okSearch = !query || card.dataset.name.indexOf(query) !== -1;
      card.hidden = !(okStatus && okSearch);
      if (!card.hidden) visible += 1;
    });
    empty.hidden = visible !== 0;
    var mode = sort.value;
    cards.sort(function (a, b) {
      if (mode === 'name') return a.dataset.nameSort.localeCompare(b.dataset.nameSort);
      if (mode === 'commits') return Number(b.dataset.commits) - Number(a.dataset.commits);
      return Number(b.dataset.age) - Number(a.dataset.age);
    });
    cards.forEach(function (card) { grid.appendChild(card); });
  }
  document.querySelectorAll('.filter').forEach(function (button) {
    button.addEventListener('click', function () {
      active = button.dataset.status;
      document.querySelectorAll('.filter').forEach(function (item) { item.classList.toggle('active', item === button); });
      apply();
    });
  });
  search.addEventListener('input', apply);
  sort.addEventListener('change', apply);
})();
</script>
</body>
</html>`;
}
