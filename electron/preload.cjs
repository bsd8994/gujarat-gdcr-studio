const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('cgdcrDesktop', {
  isDesktop: true,
  platform: process.platform,
});
