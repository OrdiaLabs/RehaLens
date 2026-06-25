const { app, BrowserWindow, session } = require("electron");
const path = require("path");

const LOCAL_PROTOCOLS = new Set(["file:", "data:", "blob:", "devtools:"]);
const BLOCKED_PROTOCOLS = ["http://*", "https://*", "ws://*", "wss://*", "ftp://*"];

function isLocalUrl(rawUrl) {
  try {
    return LOCAL_PROTOCOLS.has(new URL(rawUrl).protocol);
  } catch {
    return false;
  }
}

function blockExternalTraffic() {
  session.defaultSession.webRequest.onBeforeRequest({ urls: BLOCKED_PROTOCOLS }, (details, callback) => {
    console.warn(`[RehaLens Clinical] Blocked external request: ${details.url}`);
    callback({ cancel: true });
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: "#F6FAFE",
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      devTools: process.env.REHALENS_DEVTOOLS === "1"
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    console.warn(`[RehaLens Clinical] Blocked new window: ${url}`);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!isLocalUrl(url)) {
      event.preventDefault();
      console.warn(`[RehaLens Clinical] Blocked navigation: ${url}`);
    }
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
  app.setName("RehaLens Clinical");
  blockExternalTraffic();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
