const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dynamicIsland', {
  onBatteryEvent: (callback) => ipcRenderer.on('battery-event', (_, data) => callback(data)),
  onWifiEvent: (callback) => ipcRenderer.on('wifi-event', (_, data) => callback(data)),
  onVolumeEvent: (callback) => ipcRenderer.on('volume-event', (_, data) => callback(data)),
  onMediaEvent: (callback) => ipcRenderer.on('media-event', (_, data) => callback(data)),
  onTimeEvent: (callback) => ipcRenderer.on('time-event', (_, data) => callback(data)),
  onSystemEvent: (callback) => ipcRenderer.on('system-event', (_, data) => callback(data)),
  onTimerEvent: (callback) => ipcRenderer.on('timer-event', (_, data) => callback(data)),
  onNotificationEvent: (callback) => ipcRenderer.on('notification-event', (_, data) => callback(data)),
  sendUIEvent: (type, payload) => ipcRenderer.send('ui-event', { type, payload })
});
