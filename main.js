const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// 日记数据保存位置：C:\Users\你的用户名\AppData\Roaming\小确幸手帐\journal-data.json
const dataFile = () => path.join(app.getPath('userData'), 'journal-data.json');

function createWindow() {
  const win = new BrowserWindow({
    width: 1120,
    height: 760,
    minWidth: 920,
    minHeight: 620,
    backgroundColor: '#ffeef2',
    title: '小确幸手帐',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile('index.html');
}

ipcMain.handle('load-data', () => {
  try {
    return JSON.parse(fs.readFileSync(dataFile(), 'utf-8'));
  } catch {
    return {};
  }
});

ipcMain.handle('save-data', (_e, data) => {
  // 先写临时文件再替换，避免断电时把日记写坏
  const tmp = dataFile() + '.tmp';
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, dataFile());
  return true;
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
