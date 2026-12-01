import { escapeHtml, formatDate, formatYear, humanBytes } from './util.js';
import { STATUS, STATUS_ORDER } from './classify.js';

const STATUS_CLASS = {
  active: 'active',
  dormant: 'dormant',
  missing: 'missing',
  abandoned: 'abandoned',
  unborn: 'unborn',
};

function statusBadge(project) {
  return `<span class="badge ${STATUS_CLASS[project.status]}">${project.statusLabel}</span>`;
}

function card(project) {
  const range =
    project.firstCommitAt && project.lastCommitAt
      ? `${formatYear(project.firstCommitAt)} — ${formatYear(project.lastCommitAt)}`
      : project.lastCommitAt
        ? `? — ${formatYear(project.lastCommitAt)}`
        : '尚未出生';
  const lifespan =
    project.lifespanDays != null ? `${project.lifespanDays} 天` : project.ageDays != null ? `${project.ageDays} 天前` : '—';
  const age = project.ageDays == null ? '还没有提交' : `${project.ageDays} 天没有更新`;
  const duplicates = project.duplicates
    ? `<span class="dupe" title="可能的重名项目：${escapeHtml(project.duplicates.others.join('、'))}">重名 ×${project.duplicates.count}</span>`
    : '';
  const language = project.language || 'Unknown';

  return `<article class="grave ${STATUS_CLASS[project.status]}"
    data-name="${escapeHtml(`${project.name} ${project.path}`.toLowerCase())}"
    data-status="${project.status}"
    data-language="${escapeHtml(language)}"
    data-age="${project.ageDays ?? 9999}"
    data-commits="${project.commitCount}"
    data-name-sort="${escapeHtml(project.name.toLowerCase())}">
    <div class="grave-top">
      ${statusBadge(project)}
      <span class="lang">${escapeHtml(language)}</span>
    </div>
    <div class="rip">R.I.P.</div>
    <h2>${escapeHtml(project.name)}</h2>
    <p class="years">${escapeHtml(range)}</p>
    <p class="epitaph">${escapeHtml(project.subject || '这里长眠着一个还没写下第一行提交的项目。')}</p>
    <div class="facts">
      <span><b>${project.commitCount}</b> commits</span>
      <span><b>${project.fileCount}</b> files</span>
      <span>${escapeHtml(humanBytes(project.sizeBytes))}</span>
    </div>
    <div class="facts low">
      <span>${escapeHtml(age)}</span>
      <span>${escapeHtml(lifespan)}</span>
      ${duplicates}
    </div>
    <code class="path" title="${escapeHtml(project.path)}">${escapeHtml(project.path)}</code>
    <div class="dirt">${project.dirty ? `<span>${project.dirtyCount} 个未提交改动</span>` : ''}</div>
  </article>`;
}

function statCard(label, value, hint = '') {
  return `<div class="stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(String(value))}</strong><em>${escapeHtml(hint)}</em></div>`;
}

export function renderHtml(projects, stats, { root, generatedAt = new Date(), title = 'LOCALHOST CEMETERY' } = {}) {
  const filters = [
    ['all', '全部', stats.total],
    ...STATUS_ORDER.map((status) => [status, STATUS[status].label, stats.statusCounts[status] || 0]),
  ];
  const yearLine = `${stats.year} 年，你在这片目录里留下了 ${stats.total} 个项目；其中 ${stats.asleep} 个已经不再更新。${
    stats.oldest ? `最老的是「${stats.oldest.name}」，始于 ${formatDate(stats.oldest.firstCommitAt)}。` : ''
  }`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
:root{
  --bg:#090c0a; --bg2:#0e1410; --stone:#141b16; --stone2:#18221b;
  --bone:#e7e0d2; --muted:#879184; --dim:#566055; --line:#2a352d;
  --gold:#c9a76a; --green:#67a577; --yellow:#d8b75c; --orange:#c88a55; --red:#a95b52; --violet:#8b7fa8;
}
*{box-sizing:border-box}
[hidden]{display:none!important}
html{scroll-behavior:smooth}
body{
  margin:0; min-height:100vh; color:var(--bone);
  background:
    radial-gradient(1000px 600px at 15% -10%, #213126 0%, transparent 55%),
    radial-gradient(900px 600px at 95% 5%, #1a2028 0%, transparent 55%),
    radial-gradient(800px 600px at 50% 110%, #1b2419 0%, transparent 60%),
    var(--bg);
  font-family:"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
}
body::before{
  content:""; position:fixed; inset:0; pointer-events:none; opacity:.35;
  background-image:radial-gradient(rgba(201,167,106,.12) 1px, transparent 1px);
  background-size:26px 26px;
  mask-image:linear-gradient(180deg,#000 0%,transparent 80%);
}
.wrap{position:relative;z-index:1;width:min(1240px,100%);margin:0 auto;padding:40px clamp(18px,4vw,48px) 60px}
.kicker{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;letter-spacing:.22em;color:var(--gold);display:flex;gap:10px;align-items:center}
.kicker::before{content:"";width:24px;height:2px;background:var(--gold);opacity:.7}
header.hero{display:flex;justify-content:space-between;gap:32px;align-items:flex-end;flex-wrap:wrap;margin-bottom:30px}
h1{font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-size:clamp(42px,6vw,76px);line-height:1;letter-spacing:-.02em;margin:14px 0 12px;font-weight:600}
h1 em{font-style:normal;color:var(--gold)}
.sub{max-width:600px;margin:0;color:var(--muted);font-size:14px;line-height:1.7}
.meta{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:var(--dim);text-align:right;line-height:1.8;white-space:nowrap}
.stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin:24px 0 18px}
.stat{padding:15px 15px 13px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(20,27,22,.9),rgba(14,20,16,.9))}
.stat span{display:block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:8.5px;letter-spacing:.12em;color:var(--dim);text-transform:uppercase}
.stat strong{display:block;margin-top:6px;font-size:24px;font-weight:500;color:var(--bone);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stat em{display:block;margin-top:2px;font-style:normal;font-size:10px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.yearline{padding:14px 16px;border:1px solid #3b3424;border-radius:14px;background:linear-gradient(90deg,rgba(201,167,106,.09),rgba(201,167,106,.02));color:#cbbd9d;font-size:12.5px;line-height:1.6}
.toolbar{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;margin:28px 0 16px}
.filters{display:flex;gap:6px;flex-wrap:wrap}
.filter{border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--muted);padding:7px 12px;font:inherit;font-size:11px;cursor:pointer}
.filter:hover{border-color:var(--gold);color:var(--bone)}
.filter.active{background:var(--bone);border-color:var(--bone);color:#141b16;font-weight:700}
.tools{display:flex;gap:8px;flex-wrap:wrap}
.tools input,.tools select{border:1px solid var(--line);border-radius:9px;background:#0d130f;color:var(--bone);padding:8px 10px;font:inherit;font-size:11px;outline:none}
.tools input:focus,.tools select:focus{border-color:var(--gold)}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:start}
.grave{
  position:relative;min-height:250px;padding:18px 18px 16px;border:1px solid var(--line);
  border-radius:78px 78px 14px 14px;
  background:
    linear-gradient(180deg,rgba(23,32,25,.98),rgba(14,20,16,.98));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 16px 32px rgba(0,0,0,.22);
  transition:transform .16s ease,border-color .16s ease;
}
.grave:hover{transform:translateY(-3px);border-color:#485748}
.grave.dormant{border-color:#3d3a2b}
.grave.missing{border-color:#4a3a2c}
.grave.abandoned{border-color:#4a322f}
.grave.active{border-color:#2f4a38}
.grave.unborn{border-color:#303038}
.grave-top{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:0 6px}
.badge{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:8.5px;letter-spacing:.1em;padding:4px 7px;border-radius:999px;border:1px solid currentColor}
.badge.active{color:var(--green)}.badge.dormant{color:var(--yellow)}.badge.missing{color:var(--orange)}.badge.abandoned{color:var(--red)}.badge.unborn{color:var(--violet)}
.lang{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:9px;color:var(--dim)}
.rip{margin-top:16px;text-align:center;font-family:Georgia,serif;font-size:11px;letter-spacing:.35em;color:var(--gold);opacity:.75}
.grave h2{margin:4px 0 0;text-align:center;font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-size:24px;font-weight:500;line-height:1.2;overflow-wrap:anywhere}
.years{margin:4px 0 10px;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:var(--dim)}
.epitaph{min-height:38px;margin:0 0 13px;text-align:center;color:var(--muted);font-size:11px;line-height:1.55;font-style:italic;overflow-wrap:anywhere}
.facts{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;color:var(--muted);font-size:9.5px}
.facts b{color:var(--bone);font-weight:600}
.facts.low{margin-top:7px;color:var(--dim)}
.dupe{border:1px solid #51422b;border-radius:999px;padding:2px 6px;color:var(--gold);font-size:8px}
.path{display:block;margin-top:12px;padding:6px 8px;border:1px solid #243027;border-radius:7px;background:#0a0f0c;color:#728073;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:8.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dirt{min-height:14px;margin-top:6px;color:var(--orange);font-size:9px;text-align:center}
.empty{padding:60px 20px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:18px}
footer{margin-top:40px;padding-top:18px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;color:var(--dim);font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
footer a{color:var(--muted);text-decoration:none}
@media(max-width:980px){.stats{grid-template-columns:repeat(3,1fr)}.grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:640px){.stats{grid-template-columns:repeat(2,1fr)}.grid{grid-template-columns:1fr}.meta{text-align:left}.hero{margin-bottom:18px}}
@media print{body{background:#fff;color:#111}.grave{break-inside:avoid;background:#fff;border-color:#aaa;box-shadow:none}.tools,.filters,footer{display:none}}
</style>
</head>
<body>
<div class="wrap">
  <header class="hero">
    <div>
      <div class="kicker">LOCALHOST CEMETERY / READ-ONLY SCAN</div>
      <h1>你的项目<br><em>墓地</em></h1>
      <p class="sub">扫描 ${escapeHtml(root)} 下的本地仓库。这里不删除任何东西，只记录它们最后一次呼吸的时间。</p>
    </div>
    <div class="meta">
      GENERATED ${escapeHtml(formatDate(generatedAt))}<br>
      ${stats.total} REPOS · ${stats.languages.length} LANGUAGES<br>
      ${stats.totalCommits} COMMITS
    </div>
  </header>

  <section class="stats" aria-label="统计">
    ${statCard('PROJECTS', stats.total, '本地仓库')}
    ${statCard('ASLEEP', stats.asleep, '30 天以上没更新')}
    ${statCard('COMMITS', stats.totalCommits, '被保存下来的改动')}
    ${statCard('LANGUAGES', stats.languages.length, stats.languages.slice(0, 2).map((item) => item.name).join(' / ') || '—')}
    ${statCard('OLDEST', stats.oldest ? formatYear(stats.oldest.firstCommitAt) : '—', stats.oldest?.name || '—')}
    ${statCard('DUPLICATES', stats.duplicateClusters || 0, '可能的重名项目')}
  </section>

  <p class="yearline">${escapeHtml(yearLine)}</p>

  <div class="toolbar">
    <div class="filters" role="tablist" aria-label="按状态筛选">
      ${filters
        .map(
          ([key, label, count], index) =>
            `<button class="filter${index === 0 ? ' active' : ''}" data-status="${key}" type="button">${label} <span>${count}</span></button>`,
        )
        .join('')}
    </div>
    <div class="tools">
      <input id="search" type="search" placeholder="搜索项目 / 路径 / 语言" aria-label="搜索" />
      <select id="sort" aria-label="排序">
        <option value="age">最久未更新</option>
        <option value="commits">提交最多</option>
        <option value="name">项目名</option>
      </select>
    </div>
  </div>

  <main id="grid" class="grid">${projects.map(card).join('')}</main>
  <div id="empty" class="empty" hidden>没有符合筛选条件的项目。它们可能还活着。</div>

  <footer>
    <span>只读扫描 · 不删除文件 · ${escapeHtml(formatDate(generatedAt))}</span>
    <span>LOCALHOST CEMETERY · <a href="https://github.com/Olivia-y-l/localhost-cemetery">github.com/Olivia-y-l/localhost-cemetery</a></span>
  </footer>
</div>
<script>
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.grave'));
  var grid = document.getElementById('grid');
  var search = document.getElementById('search');
  var sort = document.getElementById('sort');
  var empty = document.getElementById('empty');
  var active = 'all';

  function apply() {
    var query = (search.value || '').toLowerCase().trim();
    var visible = 0;
    cards.forEach(function (card) {
      var statusOk = active === 'all' || card.dataset.status === active;
      var searchOk = !query || card.dataset.name.indexOf(query) !== -1;
      card.hidden = !(statusOk && searchOk);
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
