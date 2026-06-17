const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

// Disable autoplay restrictions in Electron Chromium to ensure procedural audio plays on startup
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function createWindow() {
  const mainWindow = new BrowserWindow({
    fullscreen: true,
    autoHideMenuBar: true,
    frame: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  Menu.setApplicationMenu(null);

  mainWindow.webContents.on('unresponsive', () => {
    console.warn('⚠️ [SIJA SYSTEM] Tampilan game mengalami hambatan (unresponsive).');
  });

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error(`❌ [SIJA SYSTEM] Gagal memuat aset game lokal. Code: ${errorCode}. Desc: ${errorDescription}`);
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

process.on('uncaughtException', (error) => {
  console.error('💥 [SIJA MAIN PROCESS DETECTED ERROR]:', error);
});
