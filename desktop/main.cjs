const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { execFile } = require('node:child_process');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { diagnoseProject } = require('./diagnostics.cjs');

const ROOT = app.isPackaged ? __dirname : path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin', 'cemetery.js');
const STATE_FILE = path.join(app.getPath('userData'), 'state.json');

let mainWindow = null;
let state = { root: null, roots: [], sealed: [], favorites: [], tags: {}, notes: {} };

function loadState() {
  try {
    const parsed = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object') {
      state = {
        root: typeof parsed.root === 'string' ? parsed.root : null,
        sealed: Array.isArray(parsed.sealed) ? parsed.sealed : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        roots: Array.isArray(parsed.roots) ? parsed.roots.filter((item) => typeof item === 'string') : [],
        tags: parsed.tags && typeof parsed.tags === 'object' && !Array.isArray(parsed.tags) ? parsed.tags : {},
        notes: parsed.notes && typeof parsed.notes === 'object' && !Array.isArray(parsed.notes) ? parsed.notes : {},
      };
      if (!state.roots.length && state.root) state.roots = [state.root];
      if (!state.root && state.roots.length) state.root = state.roots[0];
    }
  } catch {
    // first run
  }
}

function saveState() {
  try {
    mkdirSync(app.getPath('userData'), { recursive: true });
    writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // state is a convenience; never block the app
  }
}

function scanOne(root) {
  return new Promise((resolve, reject) => {
    if (!root || !existsSync(root)) {
      reject(new Error(`目录不存在：${root || '未选择目录'}`));
      return;
    }
    execFile(
      process.execPath,
      [CLI, root, '--json', '-', '--no-html', '--quiet', '--depth', '3'],
      {
        cwd: ROOT,
        env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
        encoding: 'utf8',
        maxBuffer: 30 * 1024 * 1024,
        timeout: 180_000,
      },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr || error.message || `扫描失败：${root}`));
          return;
        }
        try {
          resolve(JSON.parse(stdout));
        } catch (parseError) {
          reject(new Error(`解析扫描结果失败：${parseError.message}`));
        }
      },
    );
  });
}

async function scanAll(roots = state.roots) {
  const clean = (roots || []).filter((item) => typeof item === 'string' && item.trim());
  if (!clean.length) throw new Error('还没有选择扫描目录');
  const projects = [];
  const seen = new Set();
  let generatedAt = new Date().toISOString();
  for (const root of clean) {
    const data = await scanOne(root);
    generatedAt = data.generatedAt || generatedAt;
    for (const project of data.projects || []) {
      if (seen.has(project.path)) continue;
      seen.add(project.path);
      projects.push(project);
    }
  }
  state.roots = clean;
  state.root = clean[0];
  saveState();
  return {
    root: clean[0],
    roots: clean,
    generatedAt,
    projects,
    sealed: state.sealed,
    favorites: state.favorites,
    tags: state.tags,
    notes: state.notes,
  };
}

function rootFromArgs(argv = process.argv.slice(1)) {
  const inline = argv.find((arg) => arg.startsWith('--root='));
  if (inline) return path.resolve(inline.slice('--root='.length));
  const index = argv.indexOf('--root');
  return index >= 0 && argv[index + 1] ? path.resolve(argv[index + 1]) : null;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: '#100b2a',
    autoHideMenuBar: true,
    title: 'Localhost Cemetery',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event) => event.preventDefault());
  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  loadState();
  const argRoot = rootFromArgs();
  if (argRoot) {
    state.root = argRoot;
    state.roots = [argRoot];
  }
  createWindow();
  app.on('activate', () => {
    if (!mainWindow) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('state:get', () => ({ ...state }));

ipcMain.handle('folder:pick', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择要扫墓的本地目录',
    properties: ['openDirectory', 'createDirectory'],
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('scan', async (_event, root) => {
  if (root) {
    state.roots = [...new Set([...state.roots, root])];
    state.root = state.roots[0];
    saveState();
  }
  return scanAll(state.roots);
});

ipcMain.handle('roots:remove', (_event, root) => {
  state.roots = state.roots.filter((item) => item !== root);
  state.root = state.roots[0] || null;
  saveState();
  return state.roots;
});

ipcMain.handle('seal:set', (_event, projectPath, sealed) => {
  const set = new Set(state.sealed);
  if (sealed) set.add(projectPath);
  else set.delete(projectPath);
  state.sealed = [...set];
  saveState();
  return state.sealed;
});

ipcMain.handle('favorite:set', (_event, projectPath, favorite) => {
  const set = new Set(state.favorites);
  if (favorite) set.add(projectPath);
  else set.delete(projectPath);
  state.favorites = [...set];
  saveState();
  return state.favorites;
});

ipcMain.handle('meta:set', (_event, projectPath, meta = {}) => {
  if (Array.isArray(meta.tags)) {
    const tags = [...new Set(meta.tags.map((tag) => String(tag).trim()).filter(Boolean))].slice(0, 12);
    if (tags.length) state.tags[projectPath] = tags;
    else delete state.tags[projectPath];
  }
  if (typeof meta.notes === 'string') {
    const notes = meta.notes.slice(0, 8000);
    if (notes.trim()) state.notes[projectPath] = notes;
    else delete state.notes[projectPath];
  }
  saveState();
  return { tags: state.tags[projectPath] || [], notes: state.notes[projectPath] || '' };
});

ipcMain.handle('project:diagnose', (_event, projectPath) => diagnoseProject(projectPath));

ipcMain.handle('project:reveal', (_event, projectPath) => {
  shell.showItemInFolder(projectPath);
});

ipcMain.handle('project:open', async (_event, projectPath) => {
  const error = await shell.openPath(projectPath);
  return error || null;
});

module.exports = { ROOT };
