const $ = (id) => document.getElementById(id);

const els = {
  statTotal: $('statTotal'),
  statActive: $('statActive'),
  statDormant: $('statDormant'),
  statMissing: $('statMissing'),
  statSealed: $('statSealed'),
  annualBtn: $('annualBtn'),
  annualYear: $('annualYear'),
  annualLine: $('annualLine'),
  viewport: $('viewport'),
  world: $('world'),
  graves: $('graves'),
  folderPath: $('folderPath'),
  folderBtn: $('folderBtn'),
  searchInput: $('searchInput'),
  zoomOut: $('zoomOut'),
  fitBtn: $('fitBtn'),
  zoomIn: $('zoomIn'),
  whisper: $('whisper'),
  details: $('details'),
  detailsTabs: $('detailsTabs'),
  detailsClose: $('detailsClose'),
  detailsLang: $('detailsLang'),
  detailsName: $('detailsName'),
  detailsStatus: $('detailsStatus'),
  detailsDesc: $('detailsDesc'),
  detailsLast: $('detailsLast'),
  detailsLoc: $('detailsLoc'),
  detailsDeps: $('detailsDeps'),
  detailsCommits: $('detailsCommits'),
  detailsHealth: $('detailsHealth'),
  detailsHealthNote: $('detailsHealthNote'),
  detailsPath: $('detailsPath'),
  detailsEpitaph: $('detailsEpitaph'),
  favoriteBtn: $('favoriteBtn'),
  detailsTags: $('detailsTags'),
  tagInput: $('tagInput'),
  noteInput: $('noteInput'),
  detailsHeat: $('detailsHeat'),
  detailsMonths: $('detailsMonths'),
  detailsMilestones: $('detailsMilestones'),
  activityTotal: $('activityTotal'),
  panelCat: $('panelCat'),
  sceneExtension: $('sceneExtension'),
  revealBtn: $('revealBtn'),
  sealBtn: $('sealBtn'),
  emptyState: $('emptyState'),
  emptyScanBtn: $('emptyScanBtn'),
  loading: $('loading'),
  toast: $('toast'),
  filters: $('filters'),
  filterAll: $('filterAll'),
  filterActive: $('filterActive'),
  filterDormant: $('filterDormant'),
  filterMissing: $('filterMissing'),
  filterAbandoned: $('filterAbandoned'),
  filterSealed: $('filterSealed'),
  filterFavorite: $('filterFavorite'),
  rescanBtn: $('rescanBtn'),
  settingsBtn: $('settingsBtn'),
  annualDialog: $('annualDialog'),
  annualClose: $('annualClose'),
  annualTitle: $('annualTitle'),
  annualSummary: $('annualSummary'),
  annualGrid: $('annualGrid'),
  diagnoseBtn: $('diagnoseBtn'),
  rootsDialog: $('rootsDialog'),
  rootsClose: $('rootsClose'),
  rootsList: $('rootsList'),
  addRootBtn: $('addRootBtn'),
  diagnoseDialog: $('diagnoseDialog'),
  diagnoseClose: $('diagnoseClose'),
  diagnoseTitle: $('diagnoseTitle'),
  diagnosePath: $('diagnosePath'),
  diagnoseChecks: $('diagnoseChecks'),
  diagnoseCommands: $('diagnoseCommands'),
  diagnoseNote: $('diagnoseNote'),
};

const WORLD_WIDTH = 1900;
const STATUS = {
  active: { label: '活跃', color: '#67d391', health: 92, healthLabel: '还在呼吸', healthNote: '最近 30 天还有提交，墓碑上的灯亮着。' },
  dormant: { label: '休眠', color: '#f2c14e', health: 58, healthLabel: '睡着了', healthNote: '已经有一段时间没有提交，但还不算彻底安静。' },
  missing: { label: '失联', color: '#f2a65a', health: 27, healthLabel: '很久没消息', healthNote: '半年以上没有提交。也许在忙别的，也许只是忘了。' },
  abandoned: { label: '待安息', color: '#e05d5d', health: 7, healthLabel: '几乎静止', healthNote: '超过一年没有提交，杂草已经开始接管这里。' },
  unborn: { label: '未出生', color: '#8b8aa8', health: 3, healthLabel: '尚且空白', healthNote: '仓库还没有第一次提交。墓碑上只有名字。' },
  sealed: { label: '封存', color: '#a78bfa', health: 0, healthLabel: '由你封存', healthNote: '你亲手给它贴上了封条。它不会打扰你，但也没有消失。' },
};

const LANG_ICONS = {
  JavaScript: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="8" fill="#f5d93c"/><text x="32" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="27" font-weight="900" fill="#19152b">JS</text></svg>`,
  TypeScript: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="8" fill="#3178c6"/><text x="32" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="29" font-weight="900" fill="#fff">TS</text></svg>`,
  Python: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 27c0-8 6-14 14-14h8c6 0 10 4 10 10v10c0 4-3 7-7 7H28c-5 0-8 3-8 8v2" fill="#3776ab"/><path d="M44 37c0 8-6 14-14 14h-8c-6 0-10-4-10-10V31c0-4 3-7 7-7h17c5 0 8-3 8-8v-2" fill="#ffd43b"/><circle cx="26" cy="20" r="3" fill="#eaf4ff"/><circle cx="38" cy="44" r="3" fill="#181628"/></svg>`,
  Vue: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 11h14l14 24 14-24h14L32 57z" fill="#41b883"/><path d="M18 11h9l5 9 5-9h9L32 37z" fill="#34495e"/></svg>`,
  React: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="5" fill="#61dafb"/><g fill="none" stroke="#61dafb" stroke-width="3"><ellipse cx="32" cy="32" rx="24" ry="9"/><ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(120 32 32)"/></g></svg>`,
  Go: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="21" fill="#00add8"/><circle cx="25" cy="30" r="5" fill="#f6fbff"/><circle cx="39" cy="30" r="5" fill="#f6fbff"/><circle cx="25" cy="30" r="2" fill="#1b1830"/><circle cx="39" cy="30" r="2" fill="#1b1830"/><path d="M23 41c5 5 13 5 18 0" fill="none" stroke="#0b2833" stroke-width="3" stroke-linecap="round"/><path d="M9 27h8M8 33h9" stroke="#00add8" stroke-width="3"/></svg>`,
  Ruby: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 25l10-14h20l10 14-28 31z" fill="#c93f46"/><path d="M12 25l10-14h20l10 14z" fill="#f06b6b"/><path d="M32 56L22 25h20z" fill="#a82d35"/></svg>`,
  Docker: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 35h40c4 0 8-3 8-7 3 1 5 3 6 6-2 10-10 17-24 17H20C12 51 8 44 8 35z" fill="#2496ed"/><rect x="14" y="27" width="8" height="7" fill="#54b9ff"/><rect x="24" y="27" width="8" height="7" fill="#54b9ff"/><rect x="34" y="27" width="8" height="7" fill="#54b9ff"/><rect x="24" y="18" width="8" height="7" fill="#54b9ff"/><rect x="34" y="18" width="8" height="7" fill="#54b9ff"/><circle cx="51" cy="21" r="2" fill="#a8e4ff"/></svg>`,
  Java: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 20h27v20c0 10-6 16-14 16S18 50 18 40z" fill="#f2f0ff"/><path d="M21 24h21" stroke="#d9d3f8" stroke-width="3"/><path d="M45 26h5c5 0 5 11 0 11h-5" fill="none" stroke="#f2f0ff" stroke-width="4"/><path d="M25 13c-5-5 4-6 0-11M34 13c-5-5 4-6 0-11" fill="none" stroke="#e9e4ff" stroke-width="3" stroke-linecap="round"/></svg>`,
  C: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="10" fill="#5d6cc0"/><text x="32" y="46" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="900" fill="#fff">C</text></svg>`,
  'C++': `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="10" fill="#5d6cc0"/><text x="32" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="25" font-weight="900" fill="#fff">C++</text></svg>`,
  Shell: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="10" width="54" height="44" rx="7" fill="#19162d" stroke="#8f83c8" stroke-width="3"/><text x="14" y="40" font-family="Consolas, monospace" font-size="24" font-weight="900" fill="#67d391">&gt;_</text></svg>`,
  HTML: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 6h40l-4 45-16 7-16-7z" fill="#e8833a"/><text x="32" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="900" fill="#fff">5</text></svg>`,
  CSS: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 6h40l-4 45-16 7-16-7z" fill="#4f8fe8"/><text x="32" y="39" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="900" fill="#fff">CSS</text></svg>`,
  Spring: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 42c19 9 34-6 40-27-14 5-31 4-40 27z" fill="#6db33f"/><path d="M15 46c14-2 19-11 24-21" fill="none" stroke="#d9f2b8" stroke-width="3" stroke-linecap="round"/></svg>`,
  Angular: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 5l26 10-4 31-22 13L10 46 6 15z" fill="#dd0031"/><path d="M32 12l17 38h-7l-4-9H26l-4 9h-7z" fill="#f5f5ff"/><path d="M32 22l-5 13h10z" fill="#dd0031"/></svg>`,
};

const LANG_STYLE = {
  JavaScript: ['JS', '#f6d55c'],
  TypeScript: ['TS', '#5aa9ff'],
  Python: ['PY', '#7ec8e3'],
  Ruby: ['RB', '#ef7b7b'],
  Go: ['GO', '#6fd7d0'],
  Rust: ['RS', '#d9a066'],
  Java: ['JV', '#e08f62'],
  Kotlin: ['KT', '#b18cff'],
  'C#': ['C#', '#9d8cff'],
  'C++': ['C+', '#6fa9e8'],
  C: ['C', '#8aa4c8'],
  PHP: ['PHP', '#a99ad8'],
  Swift: ['SW', '#f29b6b'],
  Dart: ['DT', '#63c8b8'],
  Shell: ['SH', '#8fd18f'],
  Vue: ['VUE', '#6fd39b'],
  Svelte: ['SV', '#ff9a76'],
  HTML: ['HT', '#e8835a'],
  CSS: ['CSS', '#7fa7ef'],
  SCSS: ['SC', '#e39ac8'],
  Less: ['LS', '#9fa8d8'],
  SQL: ['SQL', '#e0bd73'],
  Lua: ['LUA', '#7f9cf5'],
  R: ['R', '#83b5e8'],
  Elixir: ['EX', '#b58ad8'],
  Unknown: ['?', '#b8afd0'],
};

const EPITAPHS = {
  active: '“下次一定补测试。”',
  dormant: '“等我忙完这阵就回来。”',
  missing: '“先放着，没删。”',
  abandoned: '“It worked on my machine.”',
  sealed: '“已归档。不是遗忘。”',
  unborn: '“从明天开始。”',
};

const SLOT_X = [880, 660, 1100, 440, 1320];
const ROW_GAP = 220;
const STONE_BY_LANGUAGE = {
  JavaScript: 'stone-js.png',
  TypeScript: 'stone-js.png',
  Python: 'stone-python.png',
  Java: 'stone-java.png',
  Kotlin: 'stone-java.png',
  Scala: 'stone-java.png',
  C: 'stone-cpp.png',
  'C++': 'stone-cpp.png',
  'C#': 'stone-cpp.png',
  Rust: 'stone-cpp.png',
  Go: 'stone-cpp.png',
  Vue: 'stone-cross.png',
  Ruby: 'stone-cross.png',
  HTML: 'stone-cross.png',
  CSS: 'stone-cross.png',
  SCSS: 'stone-cross.png',
  Shell: 'stone-cross.png',
  PHP: 'stone-cross.png',
  Swift: 'stone-cross.png',
  Dart: 'stone-cross.png',
  Unknown: 'stone-skull.png',
};

const state = {
  root: null,
  roots: [],
  projects: [],
  sealed: new Set(),
  favorites: new Set(),
  tags: {},
  notes: {},
  selected: null,
  filter: 'all',
  query: '',
  noteTimer: null,
  noteDirty: false,
  camera: { x: 0, y: 0, scale: 0.65 },
  worldHeight: 1200,
  positions: [],
  autoFit: true,
  scanning: false,
  demo: false,
  toastTimer: null,
  whisperTimer: null,
  eventTimer: null,
};

const formatInt = new Intl.NumberFormat('zh-CN');

function statusOf(project) {
  return state.sealed.has(project.path) ? 'sealed' : project.status;
}

function uiProjects() {
  return state.projects.map((project) => {
    const uiStatus = statusOf(project);
    return {
      ...project,
      uiStatus,
      uiMeta: STATUS[uiStatus] || STATUS.unknown || STATUS.unborn,
      tags: state.tags[project.path] || [],
      note: state.notes[project.path] || '',
      favorite: state.favorites.has(project.path),
    };
  });
}

function daysAgoText(days) {
  if (days == null) return '没有提交';
  if (days <= 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 30) return `${days} 天前`;
  if (days < 365) return `${Math.floor(days / 30)} 个月前`;
  const years = Math.floor(days / 365);
  return years <= 1 ? '1 年前' : `${years} 年前`;
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return '—';
  return formatInt.format(Math.round(value));
}

function formatLoc(project) {
  if (!project.loc) return '没有源码';
  const prefix = project.locEstimated ? '~' : '';
  return `${prefix}${formatNumber(project.loc)} 行`;
}

function formatCompact(value) {
  if (!Number.isFinite(value)) return '—';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return formatNumber(value);
}

function langInfo(language) {
  return LANG_STYLE[language] || [String(language || '?').slice(0, 3).toUpperCase(), '#b8afd0'];
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char]);
}

function languageIcon(language) {
  if (LANG_ICONS[language]) return LANG_ICONS[language];
  const [abbr, color] = langInfo(language);
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="10" fill="${color}"/><text x="32" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-size="${abbr.length > 2 ? 16 : 22}" font-weight="900" fill="#19152b">${escapeXml(abbr)}</text></svg>`;
}

const SLEEPING_CAT = `<svg viewBox="0 0 96 56" aria-hidden="true">
  <ellipse cx="42" cy="39" rx="31" ry="14" fill="#e8a35d" stroke="#4a3450" stroke-width="2"/>
  <ellipse cx="42" cy="43" rx="25" ry="8" fill="#f6d3a3"/>
  <path d="M65 41c12 0 17 4 12 9" fill="none" stroke="#4a3450" stroke-width="8" stroke-linecap="round"/>
  <path d="M65 41c12 0 17 4 12 9" fill="none" stroke="#e8a35d" stroke-width="5" stroke-linecap="round"/>
  <circle cx="68" cy="31" r="14" fill="#f0b46e" stroke="#4a3450" stroke-width="2"/>
  <path d="M57 23l-2-12 12 7M79 23l2-12-12 7" fill="#f0b46e" stroke="#4a3450" stroke-width="2" stroke-linejoin="round"/>
  <path d="M61 31c1.5 1.5 3.5 1.5 5 0M71 31c1.5 1.5 3.5 1.5 5 0" fill="none" stroke="#4a3450" stroke-width="2" stroke-linecap="round"/>
  <path d="M67 36h4" stroke="#a45e51" stroke-width="2" stroke-linecap="round"/>
  <path d="M81 31c5-5 9-4 7 1" fill="none" stroke="#f0b46e" stroke-width="3" stroke-linecap="round"/>
  <path d="M31 29h13M27 34h16M39 24h9" stroke="#c47b3f" stroke-width="3" stroke-linecap="round"/>
</svg>`;

function hashText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function setText(node, value) {
  if (node) node.textContent = value;
}

function showToast(message, duration = 2800) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => els.toast.classList.remove('show'), duration);
}

function showWhisper(message, duration = 6500) {
  els.whisper.textContent = message;
  els.whisper.classList.add('show');
  clearTimeout(state.whisperTimer);
  state.whisperTimer = setTimeout(() => els.whisper.classList.remove('show'), duration);
}

function setLoading(active) {
  state.scanning = active;
  els.loading.hidden = !active;
  els.rescanBtn.disabled = active;
  els.folderBtn.disabled = active;
  els.emptyScanBtn.disabled = active;
}

function setFolderLabel(roots = state.roots) {
  const list = Array.isArray(roots) ? roots.filter(Boolean) : roots ? [roots] : [];
  const label = list.length
    ? list.length === 1
      ? list[0]
      : `${list.length} 个目录 · ${list[0]}`
    : state.demo
      ? '演示数据 · 选择目录开始'
      : '未选择目录';
  els.folderPath.textContent = label;
  els.folderPath.title = list.join('\n');
}

function computeCounts(projects = uiProjects()) {
  const counts = { all: projects.length, active: 0, dormant: 0, missing: 0, abandoned: 0, sealed: 0, unborn: 0 };
  for (const project of projects) {
    counts[project.uiStatus] = (counts[project.uiStatus] || 0) + 1;
  }
  return counts;
}

function updateStats(projects = uiProjects()) {
  const counts = computeCounts(projects);
  setText(els.statTotal, formatNumber(counts.all));
  setText(els.statActive, formatNumber(counts.active));
  setText(els.statDormant, formatNumber(counts.dormant));
  setText(els.statMissing, formatNumber(counts.missing));
  setText(els.statSealed, formatNumber(counts.sealed));
  setText(els.filterAll, formatNumber(counts.all));
  setText(els.filterActive, formatNumber(counts.active));
  setText(els.filterDormant, formatNumber(counts.dormant));
  setText(els.filterMissing, formatNumber(counts.missing));
  setText(els.filterAbandoned, formatNumber(counts.abandoned));
  setText(els.filterSealed, formatNumber(counts.sealed));
  setText(els.filterFavorite, formatNumber(projects.filter((project) => state.favorites.has(project.path)).length));

  const year = new Date().getFullYear();
  const newOnes = state.projects.filter((project) => project.firstYear === year).length;
  setText(els.annualYear, `${year} 年度`);
  setText(els.annualLine, state.projects.length ? `${year} · ${newOnes} 个新坑` : '扫描后生成');
}

const ROW_X_OFFSET = [
  [0, 18, -8, 26, -20],
  [14, -16, 22, -6, 10],
  [8, -20, 14, 18, -10],
];
const ROW_Y_OFFSET = [
  [-6, 10, 0, 14, -12],
  [10, -8, 12, -4, 6],
  [16, -12, 6, -14, 12],
];

function computePositions(projects) {
  const positions = [];
  let maxY = 0;
  projects.forEach((project, index) => {
    const row = Math.floor(index / SLOT_X.length);
    const column = index % SLOT_X.length;
    const seed = hashText(project.path || project.name || String(index));
    const x = SLOT_X[column] + ROW_X_OFFSET[row % 3][column] + ((seed % 21) - 10);
    const y = 430 + row * ROW_GAP + ROW_Y_OFFSET[row % 3][column] + (((seed >> 6) % 17) - 8);
    positions.push({
      x,
      y,
      row,
      tilt: (((seed >> 9) % 13) - 6) * 0.9,
    });
    maxY = Math.max(maxY, y + 108);
  });
  return { positions, maxY };
}

function matchesQuery(project) {
  const query = state.query.trim().toLowerCase();
  if (!query) return true;
  return [
    project.name,
    project.path,
    project.language,
    project.subject,
    project.note,
    ...(project.tags || []),
  ].filter(Boolean).join(' ').toLowerCase().includes(query);
}

function matchesFilter(project, filter = state.filter) {
  if (filter === 'all') return true;
  if (filter === 'favorite') return state.favorites.has(project.path);
  return project.uiStatus === filter;
}

function graveElement(project, position, index) {
  const meta = project.uiMeta;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'grave';
  button.dataset.status = project.uiStatus;
  button.dataset.index = String(index);
  button.style.left = `${position.x}px`;
  button.style.top = `${position.y}px`;
  button.style.setProperty('--tilt', `${position.tilt.toFixed(2)}deg`);
  const seed = hashText(project.path || project.name || String(index));
  const hue = ((seed % 13) - 6) * 1.8;
  const saturation = 0.93 + ((seed >> 2) % 6) * 0.025;
  const brightness = 0.94 + ((seed >> 4) % 6) * 0.022;
  const depthScale = position.row === 0 ? 0.9 : 1;
  button.style.setProperty('--stone-scale', ((0.94 + ((seed >> 3) % 7) * 0.015) * depthScale).toFixed(3));
  button.style.setProperty(
    '--stone-filter',
    `hue-rotate(${hue.toFixed(1)}deg) saturate(${saturation.toFixed(2)}) brightness(${brightness.toFixed(2)})`,
  );
  const styleVariant = seed % 7;
  if (styleVariant === 0) button.classList.add('worn');
  else if (styleVariant === 1) button.classList.add('lean');
  else if (styleVariant === 2) button.classList.add('mossy');
  button.setAttribute('aria-label', `${project.name}，${meta.label}，${daysAgoText(project.ageDays)}`);
  button.title = `${project.name}\n${project.path}`;
  if (!matchesFilter(project)) button.classList.add('filtered');
  if (state.selected === project.path) button.classList.add('selected');

  const altType = index % 5 === 1 ? 'alt-grave-small' : index % 5 === 3 ? 'alt-grave-cross' : null;
  if (altType) button.classList.add(altType === 'alt-grave-small' ? 'alt-small' : 'alt-cross');
  const stone = document.createElement('img');
  stone.className = 'stone-art';
  stone.src = altType
    ? `./assets/${altType}.png`
    : `./assets/${STONE_BY_LANGUAGE[project.language] || 'stone-cross.png'}`;
  stone.alt = '';
  stone.draggable = false;
  const name = element('span', 'grave-name', project.name);
  const pill = element('span', 'status-pill', meta.label);
  const cat = element('span', 'grave-cat');
  cat.innerHTML = SLEEPING_CAT;
  const ground = element('span', 'grave-ground');
  button.append(stone, ground, name, pill, cat);
  if (altType) {
    const badge = element('span', 'lang-badge');
    badge.innerHTML = languageIcon(project.language);
    badge.title = project.language || 'Unknown';
    button.append(badge);
  }
  if (styleVariant === 0) {
    const crack = element('span', 'grave-crack');
    button.append(crack);
  }
  const decoration = seed % 6;
  if (decoration === 0 || decoration === 1 || decoration === 2) {
    const extra = document.createElement('img');
    extra.className = `grave-extra ${decoration === 1 ? 'left' : 'right'}${decoration === 2 ? ' flowers' : ''}`;
    extra.src = decoration === 2 ? './assets/prop-flowers.png' : './assets/prop-flower-bed.png';
    extra.alt = '';
    extra.draggable = false;
    button.append(extra);
  } else if (decoration === 3) {
    const extra = document.createElement('img');
    extra.className = 'grave-extra left';
    extra.src = './assets/prop-rock-a.png';
    extra.alt = '';
    extra.draggable = false;
    button.append(extra);
  }
  return button;
}

function renderSceneExtension() {
  if (!els.sceneExtension) return;
  const needed = Math.max(0, Math.ceil((state.worldHeight - 1069) / 1000));
  els.world.classList.toggle('extended', needed > 0);
  if (needed === 0) {
    els.sceneExtension.replaceChildren();
    return;
  }
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < needed; index += 1) {
    const plate = document.createElement('img');
    plate.className = 'extension-plate';
    plate.src = `./assets/ground-${(index % 3) + 1}.png`;
    plate.alt = '';
    plate.draggable = false;
    plate.style.top = `${index * 1000}px`;
    fragment.append(plate);
  }
  els.sceneExtension.replaceChildren(fragment);
}

function renderCemetery({ fit = false } = {}) {
  const projects = uiProjects();
  const { positions, maxY } = computePositions(projects);
  state.positions = positions;
  state.worldHeight = Math.max(1069, maxY + 99);
  els.world.style.width = `${WORLD_WIDTH}px`;
  els.world.style.height = `${state.worldHeight}px`;
  renderSceneExtension();

  const fragment = document.createDocumentFragment();
  projects.forEach((project, index) => {
    fragment.append(graveElement(project, positions[index], index));
  });
  els.graves.replaceChildren(fragment);

  updateStats(projects);
  updateFilterButtons();

  const current = projects.find((project) => project.path === state.selected);
  if (current) {
    els.details.hidden = false;
    updateDetails(current);
  } else {
    state.selected = null;
    els.details.hidden = true;
  }

  if (projects.length === 0) {
    els.emptyState.hidden = false;
    els.details.hidden = true;
  } else {
    els.emptyState.hidden = true;
  }

  if (fit || state.autoFit) {
    requestAnimationFrame(() => fitView());
  } else {
    applyCamera();
  }
}

function updateFilterButtons() {
  for (const button of els.filters.querySelectorAll('.filter')) {
    button.classList.toggle('active', button.dataset.status === state.filter);
  }
  for (const grave of els.graves.querySelectorAll('.grave')) {
    const project = uiProjects()[Number(grave.dataset.index)];
    if (!project) continue;
    const visible = matchesFilter(project) && matchesQuery(project);
    grave.classList.toggle('filtered', !visible);
  }
}

function visibleRightReserve() {
  if (els.details.hidden) return 16;
  if (els.viewport.clientWidth < 900) return Math.min(300, els.viewport.clientWidth * 0.34);
  return 372;
}

function fitView() {
  const viewportWidth = els.viewport.clientWidth;
  const viewportHeight = els.viewport.clientHeight;
  if (!viewportWidth || !viewportHeight) {
    state.camera = { x: 0, y: 0, scale: 0.7 };
    applyCamera();
    return;
  }
  if (!state.positions.length) {
    state.camera = { x: 0, y: 0, scale: coverScale() };
    applyCamera();
    return;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let maxBottom = 0;
  for (const position of state.positions) {
    minX = Math.min(minX, position.x - 110);
    maxX = Math.max(maxX, position.x + 110);
    maxBottom = Math.max(maxBottom, position.y + 112);
  }

  minX = Math.min(minX, 150);
  const reserve = visibleRightReserve();
  const availWidth = Math.max(380, viewportWidth - reserve - 52);
  const availHeight = Math.max(300, viewportHeight - 116);
  const contentWidth = maxX - minX;
  const scaleW = availWidth / contentWidth;
  const scaleH = availHeight / (maxBottom + 10);
  const minScale = Math.max(0.34, coverScale());
  let scale = Math.min(scaleW, scaleH, 0.8);
  scale = Math.max(scale, minScale);
  const left = 26 + (availWidth - contentWidth * scale) / 2;
  state.camera.scale = scale;
  state.camera.x = left - minX * scale;
  state.camera.y = 0;
  state.autoFit = true;
  clampCamera();
  applyCamera();
}

function applyCamera() {
  const { x, y, scale } = state.camera;
  els.world.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
}

function coverScale() {
  const viewWidth = els.viewport.clientWidth;
  const viewHeight = els.viewport.clientHeight;
  if (!viewWidth || !viewHeight) return 0.34;
  return Math.max(viewWidth / WORLD_WIDTH, viewHeight / state.worldHeight);
}

function clampCamera() {
  const minimum = coverScale();
  if (state.camera.scale < minimum) state.camera.scale = minimum;
  const width = WORLD_WIDTH * state.camera.scale;
  const height = state.worldHeight * state.camera.scale;
  const viewWidth = els.viewport.clientWidth;
  const viewHeight = els.viewport.clientHeight;
  state.camera.x = Math.min(0, Math.max(viewWidth - width, state.camera.x));
  state.camera.y = Math.min(0, Math.max(viewHeight - height, state.camera.y));
}

function zoomAt(clientX, clientY, factor, markManual = true) {
  if (markManual) state.autoFit = false;
  const rect = els.viewport.getBoundingClientRect();
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  const minScale = Math.max(0.34, coverScale());
  const next = Math.min(1.3, Math.max(minScale, state.camera.scale * factor));
  if (Math.abs(next - state.camera.scale) < 0.0001) return;
  const worldX = (px - state.camera.x) / state.camera.scale;
  const worldY = (py - state.camera.y) / state.camera.scale;
  state.camera.scale = next;
  state.camera.x = px - worldX * next;
  state.camera.y = py - worldY * next;
  clampCamera();
  applyCamera();
}

function setDetailsTab(tab = 'profile') {
  if (!els.detailsTabs) return;
  for (const button of els.detailsTabs.querySelectorAll('button[data-panel-tab]')) {
    button.classList.toggle('active', button.dataset.panelTab === tab);
  }
  for (const panel of els.details.querySelectorAll('.details-panel')) {
    panel.hidden = panel.dataset.panel !== tab;
  }
}

function selectProject(project, { whisper = true } = {}) {
  if (!project) return;
  const changed = state.selected !== project.path;
  if (changed && state.noteDirty) saveNotes(els.noteInput.value);
  state.selected = project.path;
  for (const grave of els.graves.querySelectorAll('.grave')) {
    const index = Number(grave.dataset.index);
    const candidate = uiProjects()[index];
    grave.classList.toggle('selected', candidate?.path === project.path);
  }
  updateDetails(project);
  els.details.hidden = false;
  if (changed) {
    state.noteDirty = false;
    els.details.scrollTop = 0;
    setDetailsTab('profile');
  }
  if (whisper) {
    showWhisper(`${project.name}：${project.subject || '最后一条提交已被风吹散。'}`, 4200);
  }
}

function closeDetails() {
  if (state.noteDirty) saveNotes(els.noteInput.value);
  state.selected = null;
  els.details.hidden = true;
  for (const grave of els.graves.querySelectorAll('.grave.selected')) {
    grave.classList.remove('selected');
  }
  if (state.autoFit) requestAnimationFrame(fitView);
}

function escapeText(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function lastMonths(count = 12) {
  const now = new Date();
  const result = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    result.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: `${date.getMonth() + 1}月`,
    });
  }
  return result;
}

function renderActivity(project) {
  if (!els.detailsHeat) return;
  const months = lastMonths(12);
  const counts = months.map((month) => Number(project.activity?.[month.key] || 0));
  const max = Math.max(1, ...counts);
  const total = counts.reduce((sum, count) => sum + count, 0);
  const activeMonths = counts.filter(Boolean).length;
  els.detailsHeat.innerHTML = counts
    .map((count, index) => {
      const level = count === 0 ? 0 : Math.max(1, Math.ceil((count / max) * 4));
      return `<span class="detail-heat level-${level}" title="${months[index].key} · ${count} 次提交"></span>`;
    })
    .join('');
  if (els.detailsMonths) {
    els.detailsMonths.innerHTML = months.map((month) => `<span>${month.label}</span>`).join('');
  }
  setText(els.activityTotal, total ? `近 12 个月 ${formatNumber(total)} 次提交` : '近 12 个月没有提交');
  const milestones = [
    ['第一次提交', project.firstCommitAt ? formatDate(project.firstCommitAt) : '—'],
    ['最后提交', project.lastCommitAt ? formatDate(project.lastCommitAt) : '—'],
    ['累计提交', `${formatNumber(project.commitCount || 0)} 次`],
    ['活跃月份', `${activeMonths} / 12`],
    ['README 待办', Number(project.todoCount) ? `${formatNumber(project.todoCount)} 项` : '没有'],
  ];
  if (els.detailsMilestones) {
    els.detailsMilestones.innerHTML = milestones
      .map(([label, value]) => `<div class="milestone"><span>${label}</span><b>${value}</b></div>`)
      .join('');
  }
}

function renderTags(project) {
  if (!els.detailsTags) return;
  const tags = state.tags[project.path] || project.tags || [];
  els.detailsTags.innerHTML = tags.length
    ? tags.map((tag) => `<button class="tag-chip" type="button" data-tag="${escapeText(tag)}">${escapeText(tag)} <span>×</span></button>`).join('')
    : '<span class="tag-empty">无标签</span>';
}

function currentProject() {
  return uiProjects().find((project) => project.path === state.selected);
}

async function toggleFavorite() {
  const project = currentProject();
  if (!project) return;
  const favorite = !state.favorites.has(project.path);
  if (favorite) state.favorites.add(project.path);
  else state.favorites.delete(project.path);
  if (!state.demo && window.cemetery) {
    try {
      const saved = await window.cemetery.favorite(project.path, favorite);
      state.favorites = new Set(Array.isArray(saved) ? saved : []);
    } catch (error) {
      showToast(error?.message || '收藏状态保存失败');
    }
  }
  updateDetails({ ...project, favorite });
  updateStats();
  updateFilterButtons();
  if (!favorite && state.filter === 'favorite') closeDetails();
  showToast(favorite ? `「${project.name}」已收藏。` : `「${project.name}」取消收藏。`);
}

async function persistMeta(meta) {
  const project = currentProject();
  if (!project) return;
  if (state.demo || !window.cemetery) return;
  try {
    const saved = await window.cemetery.setMeta(project.path, meta);
    if (Array.isArray(saved?.tags)) {
      if (saved.tags.length) state.tags[project.path] = saved.tags;
      else delete state.tags[project.path];
    }
    if (typeof saved?.notes === 'string') {
      if (saved.notes.trim()) state.notes[project.path] = saved.notes;
      else delete state.notes[project.path];
    }
  } catch (error) {
    showToast(error?.message || '保存失败');
  }
}

async function addTag() {
  const project = currentProject();
  if (!project || !els.tagInput) return;
  const tag = els.tagInput.value.trim().slice(0, 24);
  if (!tag) return;
  const tags = [...new Set([...(project.tags || []), tag])].slice(0, 12);
  state.tags[project.path] = tags;
  els.tagInput.value = '';
  updateDetails({ ...project, tags });
  updateFilterButtons();
  await persistMeta({ tags });
}

function removeTag(tag) {
  const project = currentProject();
  if (!project) return;
  const tags = (project.tags || []).filter((item) => item !== tag);
  if (tags.length) state.tags[project.path] = tags;
  else delete state.tags[project.path];
  updateDetails({ ...project, tags });
  updateFilterButtons();
  persistMeta({ tags });
}

function saveNotes(value) {
  const project = currentProject();
  if (!project) return;
  const notes = String(value || '').slice(0, 8000);
  if (notes.trim()) state.notes[project.path] = notes;
  else delete state.notes[project.path];
  state.noteDirty = false;
  updateFilterButtons();
  persistMeta({ notes });
}

function renderDiagnostics(result) {
  els.diagnoseTitle.textContent = `${result.name || '项目'} · 复活诊断`;
  els.diagnosePath.textContent = result.path || '';
  els.diagnoseChecks.innerHTML = (result.checks || [])
    .map((check) => `<div class="diagnose-check status-${escapeText(check.status)}"><span class="diagnose-state">${check.status === 'ok' ? '✓' : check.status === 'warn' ? '!' : '×'}</span><div><strong>${escapeText(check.label)}</strong><p>${escapeText(check.detail)}</p></div></div>`)
    .join('');
  els.diagnoseCommands.innerHTML = (result.commands || []).length
    ? result.commands
        .map((item) => `<div class="diagnose-command"><div><span>${escapeText(item.label)}</span><code>${escapeText(item.command)}</code></div><button type="button" data-command="${escapeText(item.command)}">复制</button></div>`)
        .join('')
    : '<p class="diagnose-empty">没有生成额外命令。先看上面的检查项。</p>';
  setText(els.diagnoseNote, result.note || '只读诊断。不会执行命令。');
}

async function openDiagnostics() {
  const project = currentProject();
  if (!project) return;
  if (state.demo || !window.cemetery) {
    showToast('演示模式不能诊断本地项目。');
    return;
  }
  els.diagnoseTitle.textContent = `${project.name} · 复活诊断`;
  els.diagnosePath.textContent = project.path;
  els.diagnoseChecks.innerHTML = '<p class="diagnose-empty">正在检查工作区、依赖、入口和 README...</p>';
  els.diagnoseCommands.innerHTML = '';
  els.diagnoseDialog.showModal();
  try {
    const result = await window.cemetery.diagnose(project.path);
    renderDiagnostics({ ...result, name: project.name });
  } catch (error) {
    els.diagnoseChecks.innerHTML = `<p class="diagnose-empty">${escapeText(error?.message || '诊断失败')}</p>`;
  }
}

function closeDiagnostics() {
  if (els.diagnoseDialog.open) els.diagnoseDialog.close();
}

function updateDetails(project) {
  const meta = project.uiMeta || STATUS[project.uiStatus] || STATUS.unborn;
  els.details.style.setProperty('--accent', meta.color);
  els.detailsLang.innerHTML = languageIcon(project.language);
  els.detailsLang.title = project.language || 'Unknown';
  setText(els.detailsName, project.name);
  setText(els.detailsStatus, meta.label);

  const parts = [];
  if (project.subject) parts.push(`最后一条提交：“${project.subject}”`);
  else if (project.status === 'unborn') parts.push('还没有第一条提交，墓碑只是一块空石板。');
  else parts.push('没有留下最后的留言。');
  if (project.dirty) parts.push(`工作区还有 ${project.dirtyCount} 个未提交的改动。`);
  if (project.duplicates) {
    const reasons = Array.isArray(project.duplicates.reasons) ? project.duplicates.reasons.join('、') : '同名';
    parts.push(`疑似重复（${reasons}），还有 ${project.duplicates.count - 1} 个：${project.duplicates.others.join('、')}。`);
  }
  setText(els.detailsDesc, parts.join(' '));

  setText(els.detailsLast, project.lastCommitAt ? `${formatDate(project.lastCommitAt)} · ${daysAgoText(project.ageDays)}` : '还没有提交');
  setText(els.detailsLoc, formatLoc(project));
  els.detailsLoc.title = project.locEstimated ? '部分文件过大，行数为估算值' : '扫描源码文件的行数';
  setText(els.detailsDeps, `${formatNumber(project.dependencyCount || 0)} 个`);
  setText(els.detailsCommits, `${formatNumber(project.commitCount || 0)} / ${formatNumber(project.fileCount || 0)}`);
  setText(els.detailsHealth, meta.healthLabel);
  setText(els.detailsHealthNote, meta.healthNote);
  setText(els.detailsPath, project.path);
  els.detailsPath.title = project.path;
  setText(els.detailsEpitaph, EPITAPHS[project.uiStatus] || EPITAPHS.abandoned);
  setText(els.sealBtn, statusOf(project) === 'sealed' ? '解封' : '封存');
  els.revealBtn.disabled = state.demo;
  els.revealBtn.title = state.demo ? '演示模式不能打开本地目录' : '在系统文件管理器中显示';
  els.diagnoseBtn.disabled = state.demo;
  els.diagnoseBtn.title = state.demo ? '演示模式不能诊断本地项目' : '只读检查 Git、依赖、入口和 README';
  setText(els.favoriteBtn, state.favorites.has(project.path) ? '★' : '☆');
  els.favoriteBtn.classList.toggle('active', state.favorites.has(project.path));
  els.favoriteBtn.setAttribute('aria-pressed', state.favorites.has(project.path) ? 'true' : 'false');
  renderTags(project);
  if (els.tagInput && document.activeElement !== els.tagInput) els.tagInput.value = '';
  if (els.noteInput && !state.noteDirty && document.activeElement !== els.noteInput) {
    els.noteInput.value = state.notes[project.path] || '';
  }
  renderActivity(project);
}

async function pickFolder() {
  if (state.demo) {
    showToast('当前是演示数据。用 Electron 启动后可以选择真实目录。');
    return;
  }
  if (!window.cemetery) {
    showToast('桌面桥接不可用，请用 npm start 启动。');
    return;
  }
  try {
    const root = await window.cemetery.pickFolder();
    if (!root) return;
    await scanRoot(root);
  } catch (error) {
    showToast(error?.message || '选择目录失败');
  }
}

async function scanRoot(root) {
  if (state.scanning) return;
  if (root === undefined && !state.roots.length) {
    showToast('还没有选择目录。');
    return;
  }
  setLoading(true);
  els.emptyState.hidden = true;
  els.details.hidden = true;
  state.selected = null;
  try {
    const data = await window.cemetery.scan(root);
    applyScanData(data);
    const first = state.projects.find((project) => statusOf(project) === 'active') || state.projects[0];
    if (first) selectProject({ ...first, uiStatus: statusOf(first), uiMeta: STATUS[statusOf(first)] }, { whisper: false });
    state.autoFit = true;
    renderCemetery({ fit: true });
    const counts = computeCounts();
    showWhisper(
      counts.all
        ? `登记完成：${counts.all} 块墓碑，${counts.active} 块还亮着，${counts.sealed} 块已被你封存。`
        : '这片目录里没有找到 Git 仓库。安静得像什么都没发生过。',
    );
  } catch (error) {
    const message = String(error?.message || error || '扫描失败').split('\n')[0];
    showToast(message, 5200);
    if (!state.projects.length) {
      els.emptyState.hidden = false;
      setText(els.emptyState.querySelector('h2'), '扫描失败');
      setText(els.emptyState.querySelector('p'), message);
    }
  } finally {
    setLoading(false);
  }
}

function applyScanData(data) {
  const projects = Array.isArray(data?.projects) ? data.projects : [];
  state.roots = Array.isArray(data?.roots) ? data.roots : data?.root ? [data.root] : state.roots;
  state.root = state.roots[0] || data?.root || state.root;
  state.projects = projects;
  if (Array.isArray(data?.sealed)) state.sealed = new Set(data.sealed);
  if (Array.isArray(data?.favorites)) state.favorites = new Set(data.favorites);
  if (data?.tags && typeof data.tags === 'object') state.tags = data.tags;
  if (data?.notes && typeof data.notes === 'object') state.notes = data.notes;
  state.filter = 'all';
  state.query = '';
  if (els.searchInput) els.searchInput.value = '';
  setFolderLabel(state.roots);
  setText(els.emptyState.querySelector('h2'), '这片墓地还没有墓碑');
  setText(els.emptyState.querySelector('p'), '选择一个本地目录，扫描里面的 Git 仓库。');
  document.title = state.root ? `Localhost Cemetery — ${state.root}` : 'Localhost Cemetery';
}

async function rescan() {
  if (state.demo) {
    showToast('演示模式：这里的数据不会变。选择真实目录开始扫墓。');
    return;
  }
  if (!state.roots.length) {
    await pickFolder();
    return;
  }
  await scanRoot();
}

async function toggleSeal() {
  const project = uiProjects().find((item) => item.path === state.selected);
  if (!project) return;
  const willSeal = statusOf(project) !== 'sealed';
  if (state.demo) {
    if (willSeal) state.sealed.add(project.path);
    else state.sealed.delete(project.path);
  } else {
    try {
      const sealed = await window.cemetery.seal(project.path, willSeal);
      state.sealed = new Set(Array.isArray(sealed) ? sealed : []);
    } catch (error) {
      showToast(error?.message || '封存状态保存失败');
      return;
    }
  }
  if (willSeal && state.filter !== 'all' && state.filter !== 'sealed') state.filter = 'all';
  showToast(willSeal ? `「${project.name}」被封存了。它还在，只是不再说话。` : `「${project.name}」重新回到了墓地。`);
  state.autoFit = false;
  renderCemetery();
  const refreshed = uiProjects().find((item) => item.path === project.path);
  if (refreshed) selectProject(refreshed, { whisper: false });
}

async function revealProject() {
  const project = uiProjects().find((item) => item.path === state.selected);
  if (!project) return;
  if (state.demo) {
    showToast('演示模式不能打开本地目录。');
    return;
  }
  try {
    const error = await window.cemetery?.reveal(project.path);
    if (error) showToast(error);
  } catch (error) {
    showToast(error?.message || '打开文件夹失败');
  }
}

function openAnnual() {
  const year = new Date().getFullYear();
  const projects = state.projects;
  const newOnes = projects.filter((project) => project.firstYear === year);
  const touched = projects.filter((project) => project.lastYear === year);
  const totalCommits = projects.reduce((sum, project) => sum + (project.commitCount || 0), 0);
  const totalLoc = projects.reduce((sum, project) => sum + (project.loc || 0), 0);
  const longest = [...projects].sort((a, b) => (b.lifespanDays || 0) - (a.lifespanDays || 0))[0];
  const busiest = [...projects].sort((a, b) => (b.commitCount || 0) - (a.commitCount || 0))[0];
  const topLanguage = [...projects.reduce((map, project) => {
    const key = project.language || 'Unknown';
    map.set(key, (map.get(key) || 0) + 1);
    return map;
  }, new Map()).entries()].sort((a, b) => b[1] - a[1])[0];

  setText(els.annualTitle, `${year} 年度报告`);
  if (!projects.length) {
    setText(els.annualSummary, '这片墓地还没有墓碑。先选择一个目录，扫描你的本地项目。');
    els.annualGrid.replaceChildren();
    els.annualGrid.hidden = true;
    els.annualDialog.showModal();
    return;
  }

  els.annualGrid.hidden = false;
  const buried = projects.filter((project) => project.status === 'abandoned').length;
  setText(
    els.annualSummary,
    `${year} 年，这里新立了 ${newOnes.length} 块墓碑，${touched.length} 个项目留下过提交。目前 ${buried} 个项目已经彻底安静。没有项目被删除，它们只是暂时不说话了。`,
  );

  const stats = [
    [newOnes.length, '今年新坑'],
    [touched.length, '今年有提交'],
    [totalCommits, '总提交'],
    [formatCompact(totalLoc), '代码行'],
    [longest ? longest.name : '—', '最长寿'],
    [topLanguage ? topLanguage[0] : '—', '主要语言'],
    [busiest ? `${busiest.name}` : '—', '提交最多'],
    [buried, '已入土'],
    [projects.length, '墓碑总数'],
  ];
  const fragment = document.createDocumentFragment();
  for (const [value, label] of stats) {
    const card = element('div');
    const strong = element('strong', null, String(value));
    if (String(value).length > 9) strong.style.fontSize = '14px';
    strong.title = String(value);
    const span = element('span', null, label);
    card.append(strong, span);
    fragment.append(card);
  }
  els.annualGrid.replaceChildren(fragment);
  els.annualDialog.showModal();
}

function closeAnnual() {
  if (els.annualDialog.open) els.annualDialog.close();
}

function applyFilter(filter) {
  state.filter = filter;
  updateFilterButtons();
  const selected = uiProjects().find((project) => project.path === state.selected);
  if (selected && (!matchesFilter(selected) || !matchesQuery(selected))) closeDetails();
  const counts = computeCounts();
  if (filter === 'all') showWhisper(`整片墓地：${counts.all} 块墓碑。`);
  else if (filter === 'sealed') showWhisper('封存区。你亲手按下静音键的那些项目。');
  else if (filter === 'favorite') showWhisper(`收藏夹：${state.favorites.size} 个项目。`);
  else showWhisper(`正在看 ${STATUS[filter]?.label || filter} 的墓碑，共 ${counts[filter] || 0} 块。`);
}

function renderRoots() {
  if (!els.rootsList) return;
  if (!state.roots.length) {
    els.rootsList.innerHTML = '<p class="diagnose-empty">还没有扫描目录。</p>';
    return;
  }
  els.rootsList.innerHTML = state.roots
    .map((root) => `<div class="root-row"><code>${escapeText(root)}</code><button type="button" class="remove-root" data-root="${escapeText(root)}">移除</button></div>`)
    .join('');
}

function openRootsDialog() {
  if (state.demo) {
    showToast('演示模式没有可管理的本地目录。');
    return;
  }
  renderRoots();
  els.rootsDialog.showModal();
}

function closeRootsDialog() {
  if (els.rootsDialog.open) els.rootsDialog.close();
}

async function removeRoot(root) {
  if (!window.cemetery) return;
  try {
    state.roots = await window.cemetery.removeRoot(root);
    state.root = state.roots[0] || null;
    if (!state.roots.length) {
      state.projects = [];
      state.selected = null;
      state.sealed = new Set();
      renderCemetery();
      setFolderLabel([]);
      els.emptyState.hidden = false;
      renderRoots();
      return;
    }
    renderRoots();
    await scanRoot();
  } catch (error) {
    showToast(error?.message || '移除目录失败');
  }
}

function wireEvents() {
  els.folderBtn.addEventListener('click', pickFolder);
  els.settingsBtn.addEventListener('click', openRootsDialog);
  els.emptyScanBtn.addEventListener('click', pickFolder);
  els.rescanBtn.addEventListener('click', rescan);
  els.detailsClose.addEventListener('click', closeDetails);
  els.revealBtn.addEventListener('click', revealProject);
  els.sealBtn.addEventListener('click', toggleSeal);
  els.annualBtn.addEventListener('click', openAnnual);
  els.annualClose.addEventListener('click', closeAnnual);
  els.annualDialog.addEventListener('click', (event) => {
    if (event.target === els.annualDialog) closeAnnual();
  });
  els.annualDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeAnnual();
  });
  els.searchInput.addEventListener('input', () => {
    state.query = els.searchInput.value;
    updateFilterButtons();
    const selected = currentProject();
    if (selected && (!matchesFilter(selected) || !matchesQuery(selected))) closeDetails();
  });
  els.favoriteBtn.addEventListener('click', toggleFavorite);
  els.detailsTabs.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-panel-tab]');
    if (button) setDetailsTab(button.dataset.panelTab);
  });
  els.tagInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addTag();
    }
  });
  els.detailsTags.addEventListener('click', (event) => {
    const chip = event.target.closest('.tag-chip');
    if (chip) removeTag(chip.dataset.tag);
  });
  els.noteInput.addEventListener('input', () => {
    state.noteDirty = true;
    clearTimeout(state.noteTimer);
    state.noteTimer = setTimeout(() => saveNotes(els.noteInput.value), 550);
  });
  els.noteInput.addEventListener('blur', () => {
    clearTimeout(state.noteTimer);
    saveNotes(els.noteInput.value);
  });
  els.rootsClose.addEventListener('click', closeRootsDialog);
  els.rootsDialog.addEventListener('click', (event) => {
    if (event.target === els.rootsDialog) closeRootsDialog();
  });
  els.rootsDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeRootsDialog();
  });
  els.addRootBtn.addEventListener('click', async () => {
    await pickFolder();
    renderRoots();
  });
  els.rootsList.addEventListener('click', async (event) => {
    const button = event.target.closest('.remove-root');
    if (button) await removeRoot(button.dataset.root);
  });
  els.diagnoseBtn.addEventListener('click', openDiagnostics);
  els.diagnoseClose.addEventListener('click', closeDiagnostics);
  els.diagnoseDialog.addEventListener('click', (event) => {
    if (event.target === els.diagnoseDialog) closeDiagnostics();
  });
  els.diagnoseDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDiagnostics();
  });
  els.diagnoseCommands.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-command]');
    if (!button) return;
    try {
      await navigator.clipboard.writeText(button.dataset.command);
      showToast('命令已复制。');
    } catch {
      showToast('复制失败，请手动选择命令。');
    }
  });

  els.filters.addEventListener('click', (event) => {
    const button = event.target.closest('.filter');
    if (button) applyFilter(button.dataset.status);
  });

  els.graves.addEventListener('click', (event) => {
    const grave = event.target.closest('.grave');
    if (!grave) return;
    const project = uiProjects()[Number(grave.dataset.index)];
    if (project) selectProject(project);
  });

  els.zoomOut.addEventListener('click', () => zoomAt(els.viewport.clientWidth / 2, els.viewport.clientHeight / 2, 0.84));
  els.zoomIn.addEventListener('click', () => zoomAt(els.viewport.clientWidth / 2, els.viewport.clientHeight / 2, 1.18));
  els.fitBtn.addEventListener('click', fitView);

  els.viewport.addEventListener('click', (event) => {
    if (event.target.closest('.cat')) showWhisper('猫说：删掉的功能也会在半夜做梦。');
    else if (event.target.closest('.ghost')) showWhisper('幽灵：我只是 rebase 失败了，真的。');
    else if (event.target.closest('.lantern')) showWhisper('灯还亮着，说明还有人在记得这个项目。');
  });

  let drag = null;
  els.viewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    if (event.target.closest('button, .details, .folder-chip, .zoom-box, .search-chip, dialog')) return;
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      cameraX: state.camera.x,
      cameraY: state.camera.y,
      moved: false,
    };
    els.viewport.setPointerCapture(event.pointerId);
  });

  els.viewport.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 3) {
      drag.moved = true;
      state.autoFit = false;
      els.viewport.classList.add('dragging');
    }
    if (!drag.moved) return;
    state.camera.x = drag.cameraX + dx;
    state.camera.y = drag.cameraY + dy;
    clampCamera();
    applyCamera();
  });

  const endDrag = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    els.viewport.classList.remove('dragging');
    if (els.viewport.hasPointerCapture(event.pointerId)) {
      els.viewport.releasePointerCapture(event.pointerId);
    }
  };
  els.viewport.addEventListener('pointerup', endDrag);
  els.viewport.addEventListener('pointercancel', endDrag);

  els.viewport.addEventListener('wheel', (event) => {
    if (event.target.closest('.details, .folder-chip, .zoom-box')) return;
    event.preventDefault();
    zoomAt(event.clientX, event.clientY, event.deltaY < 0 ? 1.1 : 0.9);
  }, { passive: false });

  els.viewport.addEventListener('dblclick', (event) => {
    if (event.target.closest('button, .details, .folder-chip, .zoom-box, .search-chip')) return;
    fitView();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (els.annualDialog.open) closeAnnual();
      else closeDetails();
      return;
    }
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || els.annualDialog.open) return;
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomAt(els.viewport.clientWidth / 2, els.viewport.clientHeight / 2, 1.18);
    } else if (event.key === '-') {
      event.preventDefault();
      zoomAt(els.viewport.clientWidth / 2, els.viewport.clientHeight / 2, 0.84);
    } else if (event.key === '0' || event.key.toLowerCase() === 'f') {
      event.preventDefault();
      fitView();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.autoFit) fitView();
      else {
        clampCamera();
        applyCamera();
      }
    }, 120);
  });
}

const WHISPERS = [
  '晚风穿过墓碑。这里很安静。',
  '有块墓碑还亮着灯，里面有人在敲键盘。',
  '一只幽灵路过，说自己只是 stash 忘了 pop。',
  '猫在最新的一块墓碑上踩了一个 commit。',
  '墓园管理员打了个哈欠：又一个 side project。',
  '别担心，它们没有被删除，只是暂时不说话了。',
  '有些项目不是死了，是在等一个周末。',
  '半夜的本地服务器还在跑，只是没人访问。',
];

function scheduleWhispers() {
  clearInterval(state.eventTimer);
  state.eventTimer = setInterval(() => {
    if (document.hidden) return;
    const active = uiProjects().filter((project) => project.uiStatus === 'active');
    const pool = [...WHISPERS];
    if (active.length === 1) pool.push(`${active[0].name} 还亮着灯。它在等你回来。`);
    else if (active.length > 1) pool.push(`今晚有 ${active.length} 块墓碑还亮着灯。`);
    showWhisper(pool[Math.floor(Math.random() * pool.length)]);
  }, 24_000);
}

function makeDemoProjects() {
  const now = Date.now();
  const day = 86_400_000;
  const iso = (days) => new Date(now - days * day).toISOString();
  const base = 'C:\\Users\\demo\\projects\\';
  const raw = [
    { name: 'duck-debug', language: 'JavaScript', days: 2, first: 420, commits: 186, files: 214, loc: 18240, deps: 6, subject: 'feat: let the duck watch the log file', dirty: 2 },
    { name: 'orbit-notes', language: 'TypeScript', days: 9, first: 260, commits: 94, files: 132, loc: 9600, deps: 14, subject: 'fix: keep the cursor still while syncing', dirty: 0 },
    { name: 'salary-standoff', language: 'Vue', days: 74, first: 330, commits: 63, files: 88, loc: 7100, deps: 4, subject: 'docs: add the evidence checklist', dirty: 0 },
    { name: 'qihuo-terminal', language: 'Python', days: 121, first: 610, commits: 45, files: 71, loc: 5400, deps: 9, subject: 'chore: remove local credentials', dirty: 0 },
    { name: 'pixel-garden', language: 'JavaScript', days: 246, first: 540, commits: 38, files: 53, loc: 3200, deps: 3, subject: 'wip: watering animation', dirty: 1 },
    { name: 'old-blog', language: 'Ruby', days: 430, first: 1350, commits: 120, files: 190, loc: 8800, deps: 21, subject: 'post: why I stopped posting', dirty: 0 },
    { name: 'tiny-vm', language: 'C', days: 690, first: 1500, commits: 77, files: 49, loc: 12400, deps: 0, subject: 'wip: instruction decoder', dirty: 0 },
    { name: 'empty-thoughts', language: 'Unknown', days: null, first: null, commits: 0, files: 3, loc: 0, deps: 0, subject: '', dirty: 0 },
    { name: 'commit-bug', language: 'JavaScript', days: 41, first: 390, commits: 52, files: 61, loc: 4300, deps: 2, subject: 'feat: more expressions for the little bug', dirty: 0 },
  ];

  return raw.map((item) => {
    const lastAt = item.days == null ? null : now - item.days * day;
    const activity = {};
    const seed = hashText(item.name);
    for (let offset = 11; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - offset);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if ((seed + offset * 7) % 5 !== 0 && item.commits) activity[key] = Math.max(0, Math.round(item.commits / 14) + ((seed + offset) % 5));
    }
    const firstAt = item.first == null ? null : now - item.first * day;
    let status = 'unborn';
    if (item.days != null) {
      if (item.days <= 30) status = 'active';
      else if (item.days <= 180) status = 'dormant';
      else if (item.days <= 365) status = 'missing';
      else status = 'abandoned';
    }
    return {
      name: item.name,
      packageName: item.name,
      path: base + item.name,
      branch: item.commits ? 'main' : 'unborn',
      remote: `https://github.com/Olivia-y-l/${item.name}.git`,
      lastCommitAt: lastAt,
      lastCommitIso: item.days == null ? null : iso(item.days),
      lastHash: item.commits ? 'a1b2c3d' : null,
      subject: item.subject,
      commitCount: item.commits,
      firstCommitAt: firstAt,
      dirty: item.dirty > 0,
      dirtyCount: item.dirty,
      fileCount: item.files,
      sizeBytes: item.files * 18_000,
      loc: item.loc,
      locEstimated: false,
      dependencyCount: item.deps,
      language: item.language,
      languages: [{ name: item.language, count: item.files }],
      manifests: [],
      hasReadme: true,
      hasTests: item.commits > 0,
      truncated: false,
      scannedAt: now,
      activity,
      todoCount: item.commits ? (seed % 5) : 0,
      status,
      statusLabel: STATUS[status].label,
      statusDescription: '',
      ageDays: item.days,
      lifespanDays: item.first != null && item.days != null ? item.first - item.days : null,
      firstYear: firstAt ? new Date(firstAt).getFullYear() : null,
      lastYear: lastAt ? new Date(lastAt).getFullYear() : null,
      normalizedName: item.name,
    };
  });
}

function loadDemo() {
  state.demo = true;
  state.projects = makeDemoProjects();
  state.sealed = new Set();
  state.root = null;
  state.filter = 'all';
  setFolderLabel(null);
  const first = state.projects[0];
  state.selected = first.path;
  state.autoFit = true;
  renderCemetery({ fit: true });
  const counts = computeCounts();
  showWhisper(`演示墓地：${counts.all} 块墓碑，${counts.active} 块还亮着。选择真实目录开始扫墓。`, 8000);
}

async function init() {
  wireEvents();
  scheduleWhispers();
  if (els.panelCat) els.panelCat.innerHTML = SLEEPING_CAT;
  const bridge = window.cemetery;
  if (!bridge?.isDesktop) {
    loadDemo();
    return;
  }

  try {
    const saved = await bridge.getState();
    if (Array.isArray(saved?.sealed)) state.sealed = new Set(saved.sealed);
    if (Array.isArray(saved?.favorites)) state.favorites = new Set(saved.favorites);
    if (Array.isArray(saved?.tags)) state.tags = {};
    if (saved?.tags && typeof saved.tags === 'object') state.tags = saved.tags;
    if (saved?.notes && typeof saved.notes === 'object') state.notes = saved.notes;
    if (Array.isArray(saved?.roots)) state.roots = saved.roots;
    else if (saved?.root) state.roots = [saved.root];
    if (state.roots.length) {
      state.root = state.roots[0];
      setFolderLabel(state.roots);
      await scanRoot();
    } else {
      setFolderLabel(null);
      renderCemetery();
      els.emptyState.hidden = false;
      showWhisper('这片墓地还是空的。选择一个目录，开始扫墓。', 6000);
    }
  } catch (error) {
    showToast(error?.message || '读取状态失败');
    renderCemetery();
    els.emptyState.hidden = false;
  }
}

init();
