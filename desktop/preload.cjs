const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cemetery', {
  isDesktop: true,
  getState: () => ipcRenderer.invoke('state:get'),
  pickFolder: () => ipcRenderer.invoke('folder:pick'),
  scan: (root) => ipcRenderer.invoke('scan', root),
  removeRoot: (root) => ipcRenderer.invoke('roots:remove', root),
  setMeta: (projectPath, meta) => ipcRenderer.invoke('meta:set', projectPath, meta),
  diagnose: (projectPath) => ipcRenderer.invoke('project:diagnose', projectPath),
  seal: (projectPath, sealed) => ipcRenderer.invoke('seal:set', projectPath, sealed),
  favorite: (projectPath, favorite) => ipcRenderer.invoke('favorite:set', projectPath, favorite),
  reveal: (projectPath) => ipcRenderer.invoke('project:reveal', projectPath),
  open: (projectPath) => ipcRenderer.invoke('project:open', projectPath),
});
