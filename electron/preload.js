const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sotto', {
  resize: (width, height) => ipcRenderer.send('resize', width, height),
  quit: () => ipcRenderer.send('quit'),
  openSettings: () => ipcRenderer.send('open-settings'),
  closeSettings: () => ipcRenderer.send('close-settings'),
  onSettingsChanged: (callback) => {
    ipcRenderer.on('settings-changed', callback);
    return () => ipcRenderer.removeListener('settings-changed', callback);
  },
});
