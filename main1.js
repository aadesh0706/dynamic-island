const { app, BrowserWindow, screen, ipcMain, powerMonitor, globalShortcut } = require('electron');
const path = require('path');
const si = require('systeminformation');

let mainWindow;
let timerEnd = null;

function createWindow() {
  const { width } = screen.getPrimaryDisplay().workAreaSize;
  const windowWidth = 400;
  const windowHeight = 60;

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: Math.round(width / 2 - windowWidth / 2),
    y: 15,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');
  // mainWindow.webContents.openDevTools(); // for debugging
}

function registerEvents() {
  // 1) Charging / battery using powerMonitor (works on Windows)
  const { powerMonitor } = require('electron');

  powerMonitor.on('on-ac', () => {
    mainWindow.webContents.send('battery-event', { type: 'plugged' });
  });

  powerMonitor.on('on-battery', () => {
    mainWindow.webContents.send('battery-event', { type: 'unplugged' });
  });

  // 2) Poll battery percentage + WiFi info every few seconds
  setInterval(async () => {
    try {
      const [battery, net, cpu, mem] = await Promise.all([
        si.battery(),
        si.networkInterfaces(),
        si.cpu(),
        si.mem()
      ]);

      mainWindow.webContents.send('battery-event', {
        type: 'status',
        level: battery.percent,
        isCharging: battery.isCharging
      });

      const wifi = net.find(n => n.type === 'wireless' || n.ifaceName?.includes('Wi-Fi'));
      mainWindow.webContents.send('wifi-event', {
        connected: !!wifi && wifi.ip4,
        iface: wifi ? wifi.iface : null,
        ip: wifi ? wifi.ip4 : null
      });

      mainWindow.webContents.send('system-event', {
        cpu: Math.round(cpu.load),
        mem: Math.round((mem.used / mem.total) * 100)
      });

      // Timer update
      if (timerEnd) {
        const remaining = Math.max(0, timerEnd - Date.now());
        if (remaining > 0) {
          mainWindow.webContents.send('timer-event', { type: 'update', remaining: Math.round(remaining / 1000) });
        } else {
          mainWindow.webContents.send('timer-event', { type: 'end' });
          timerEnd = null;
        }
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  }, 5000);

  // 3) Volume popup — here we just react on hotkey (Ctrl+Alt+Up/Down) as demo
  const { globalShortcut } = require('electron');

  app.whenReady().then(() => {
    globalShortcut.register('Control+Alt+Up', () => {
      mainWindow.webContents.send('volume-event', { type: 'show', direction: 'up' });
    });
    globalShortcut.register('Control+Alt+Down', () => {
      mainWindow.webContents.send('volume-event', { type: 'show', direction: 'down' });
    });
  });

  // 4) Placeholder for media events (you can later hook to Spotify/YouTube)
  // For now we'll expose manual trigger from devtools/keyboard
  ipcMain.on('ui-event', (_event, payload) => {
    if (payload.type === 'mock-media') {
      mainWindow.webContents.send('media-event', payload.payload);
    }
  });

  // 5) Time display
  globalShortcut.register('Control+Alt+T', () => {
    const now = new Date();
    mainWindow.webContents.send('time-event', {
      time: now.toLocaleTimeString(),
      date: now.toLocaleDateString()
    });
  });

  // 6) System info (CPU, Memory)
  // Already in polling

  // 7) Close app
  globalShortcut.register('Control+Alt+Q', () => {
    app.quit();
  });

  // 8) Timer
  globalShortcut.register('Control+Alt+R', () => {
    timerEnd = Date.now() + 5 * 60 * 1000; // 5 min
    mainWindow.webContents.send('timer-event', { type: 'start', duration: 5 });
  });

  // 9) Test Notification
  globalShortcut.register('Control+Alt+N', () => {
    mainWindow.webContents.send('notification-event', {
      title: 'Test Notification',
      body: 'This is a test notification'
    });
  });
}


app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  registerEvents();
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
