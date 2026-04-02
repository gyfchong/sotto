const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');

const WINDOW_WIDTH = 420;
const WINDOW_HEIGHT = 220;
const COLLAPSED_HEIGHT = 52;

let mainWin = null;
let settingsWin = null;

function getAppURL(hash) {
  if (process.env.VITE_DEV_SERVER_URL) {
    return `${process.env.VITE_DEV_SERVER_URL}#${hash}`;
  }
  return `file://${path.join(__dirname, '../dist/index.html')}#${hash}`;
}

function createWindow() {
  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize;

  const x = Math.round((screenW - WINDOW_WIDTH) / 2);
  const y = screenH - WINDOW_HEIGHT - 16;

  mainWin = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x,
    y,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    vibrancy: 'under-window',
    visualEffectState: 'active',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWin.loadURL(getAppURL('/'));

  ipcMain.on('resize', (_event, width, height) => {
    mainWin.setSize(width, height, true);
  });

  ipcMain.on('quit', () => {
    app.quit();
  });

  ipcMain.on('open-settings', () => {
    if (settingsWin) {
      settingsWin.focus();
      return;
    }

    const mainBounds = mainWin.getBounds();

    settingsWin = new BrowserWindow({
      width: 320,
      height: 400,
      x: mainBounds.x + Math.round((mainBounds.width - 320) / 2),
      y: mainBounds.y - 420,
      frame: false,
      transparent: true,
      resizable: false,
      vibrancy: 'under-window',
      visualEffectState: 'active',
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    settingsWin.loadURL(getAppURL('/settings'));

    settingsWin.on('closed', () => {
      settingsWin = null;
      mainWin?.webContents.send('settings-changed');
    });
  });

  ipcMain.on('close-settings', () => {
    if (settingsWin) {
      settingsWin.close();
      settingsWin = null;
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});
