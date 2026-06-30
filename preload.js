const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("rehalensDesktop", Object.freeze({
  platform: process.platform,
  storage: "localStorage",
  offline: true
}));
