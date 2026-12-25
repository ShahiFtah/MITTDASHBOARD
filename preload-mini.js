// Miniprikken får bare det den trenger: vise tilstand, bli flyttet, åpne appen og to knapper.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mini', {
  onState:   (cb) => ipcRenderer.on('mini-state',   (_e, d) => cb(d)),
  onSide:    (cb) => ipcRenderer.on('mini-side',    (_e, d) => cb(d)),
  onMessage: (cb) => ipcRenderer.on('mini-message', (_e, d) => cb(d)),
  size:   (w)  => ipcRenderer.send('mini-size', Number(w)),
  drag:   (t)  => ipcRenderer.send('mini-drag', t ? { x: Number(t.x), y: Number(t.y) } : null),
  open:   ()   => ipcRenderer.send('mini-open'),
  action: (a)  => ipcRenderer.send('mini-action', String(a)),
});
