export const STATUS = {
  active: { label: '活跃', description: '最近 30 天还有提交' },
  dormant: { label: '休眠', description: '30–180 天没有提交' },
  missing: { label: '失联', description: '半年到一年没有提交' },
  abandoned: { label: '入土', description: '超过一年没有提交' },
  unborn: { label: '未出生', description: '仓库还没有第一次提交' },
};

export const STATUS_ORDER = ['unborn', 'active', 'dormant', 'missing', 'abandoned'];

export function statusFor(lastCommitAt, now = Date.now()) {
  if (!lastCommitAt) return 'unborn';
  const age = (now - new Date(lastCommitAt).getTime()) / 86_400_000;
  if (age <= 30) return 'active';
  if (age <= 180) return 'dormant';
  if (age <= 365) return 'missing';
  return 'abandoned';
}

export function normalizeName(value) {
  let name = String(value || '').toLowerCase();
  name = name.replace(/[-_. ]?(final|new|old|copy|backup|test|demo|temp|tmp)([-_. ]?\d+)?$/g, '');
  name = name.replace(/[-_. ]?v?\d+$/g, '');
  name = name.replace(/\s+/g, ' ').trim();
  return name || String(value || '').toLowerCase();
}

export function decorate(project, { now = Date.now() } = {}) {
  const status = statusFor(project.lastCommitAt, now);
  const ageDays = project.lastCommitAt
    ? Math.floor((now - new Date(project.lastCommitAt).getTime()) / 86_400_000)
    : null;
  const lifespanDays =
    project.firstCommitAt && project.lastCommitAt
      ? Math.max(0, Math.floor((new Date(project.lastCommitAt) - new Date(project.firstCommitAt)) / 86_400_000))
      : null;
  return {
    ...project,
    status,
    statusLabel: STATUS[status].label,
    statusDescription: STATUS[status].description,
    ageDays,
    lifespanDays,
    firstYear: project.firstCommitAt ? new Date(project.firstCommitAt).getFullYear() : null,
    lastYear: project.lastCommitAt ? new Date(project.lastCommitAt).getFullYear() : null,
    normalizedName: normalizeName(project.name),
  };
}

export function findDuplicates(projects) {
  const signals = [
    { key: (project) => project.normalizedName || '', label: '同名', weight: 1 },
    { key: (project) => project.remoteKey || '', label: '同 remote', weight: 2 },
    { key: (project) => project.rootHash || '', label: '同根提交', weight: 3 },
  ];
  const buckets = [];
  for (const signal of signals) {
    const groups = new Map();
    for (const project of projects) {
      const value = signal.key(project);
      if (!value) continue;
      if (!groups.has(value)) groups.set(value, []);
      groups.get(value).push(project);
    }
    for (const [key, group] of groups) {
      if (group.length > 1) buckets.push({ ...signal, groupKey: key, group });
    }
  }

  const found = new Map();
  for (const bucket of buckets) {
    for (const project of bucket.group) {
      const existing = found.get(project.path) || {
        key: `${bucket.label}:${bucket.groupKey}`,
        count: 1,
        others: new Set(),
        reasons: new Set(),
        score: 0,
      };
      for (const other of bucket.group) {
        if (other.path !== project.path) existing.others.add(other.name);
      }
      existing.reasons.add(bucket.label);
      existing.score = Math.max(existing.score, bucket.weight);
      if (bucket.weight > 2) existing.key = `${bucket.label}:${bucket.groupKey}`;
      found.set(project.path, existing);
    }
  }

  const duplicates = new Map();
  for (const [projectPath, item] of found) {
    duplicates.set(projectPath, {
      key: item.key,
      count: item.others.size + 1,
      others: [...item.others],
      reasons: [...item.reasons],
      confidence: item.score >= 3 ? 'high' : item.score >= 2 ? 'medium' : 'low',
    });
  }
  return duplicates;
}

export function aggregate(projects, { now = Date.now() } = {}) {
  const statusCounts = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0]));
  const languages = new Map();
  let totalCommits = 0;
  let totalBytes = 0;
  let totalFiles = 0;
  let oldest = null;
  let newest = null;
  let mostCommits = null;
  let longestLife = null;

  for (const project of projects) {
    statusCounts[project.status] = (statusCounts[project.status] || 0) + 1;
    totalCommits += project.commitCount;
    totalBytes += project.sizeBytes;
    totalFiles += project.fileCount;
    languages.set(project.language, (languages.get(project.language) || 0) + 1);
    if (project.firstCommitAt && (!oldest || project.firstCommitAt < oldest.firstCommitAt)) oldest = project;
    if (project.lastCommitAt && (!newest || project.lastCommitAt > newest.lastCommitAt)) newest = project;
    if (!mostCommits || project.commitCount > mostCommits.commitCount) mostCommits = project;
    if (project.lifespanDays != null && (!longestLife || project.lifespanDays > longestLife.lifespanDays)) {
      longestLife = project;
    }
  }

  const year = new Date(now).getFullYear();
  const startedThisYear = projects.filter(
    (project) => project.firstYear === year,
  ).length;
  const active = statusCounts.active || 0;
  const asleep = projects.length - active;

  return {
    total: projects.length,
    statusCounts,
    languages: [...languages.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
    totalCommits,
    totalBytes,
    totalFiles,
    oldest,
    newest,
    mostCommits,
    longestLife,
    startedThisYear,
    asleep,
    year,
    duplicateClusters: [...new Set(projects.map((project) => project.duplicates?.key).filter(Boolean))].length,
  };
}
