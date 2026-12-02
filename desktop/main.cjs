const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { execFile } = require('node:child_process');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin', 'cemetery.js');
const STATE_FILE = path.join(app.getPath('userData'), 'state.json');

let mainWindow = null;
let state = { root: null, sealed: [], favorites: [] };

function loadState() {
  try {
    const parsed = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object') {
      state = {
        root: typeof parsed.root === 'string' ? parsed.root : null,
        sealed: Array.isArray(parsed.sealed) ? parsed.sealed : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      };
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

function scan(root) {
  return new Promise((resolve, reject) => {
    if (!root || !existsSync(root)) {
      reject(new Error('目录不存在，请重新选择文件夹'));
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
          reject(new Error(stderr || error.message || '扫描失败'));
          return;
        }
        try {
          const data = JSON.parse(stdout);
          state.root = root;
          saveState();
          resolve({ ...data, sealed: state.sealed, favorites: state.favorites });
        } catch (parseError) {
          reject(new Error(`解析扫描结果失败：${parseError.message}`));
        }
      },
    );
  });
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
  if (argRoot) state.root = argRoot;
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
  const target = root || state.root;
  const data = await scan(target);
  return data;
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

ipcMain.handle('project:reveal', (_event, projectPath) => {
  shell.showItemInFolder(projectPath);
});

ipcMain.handle('project:open', async (_event, projectPath) => {
  const error = await shell.openPath(projectPath);
  return error || null;
});

module.exports = { ROOT };
