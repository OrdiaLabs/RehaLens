const fs = require("fs");
const path = require("path");

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== "win32") return;

  const source = path.join(context.appOutDir, "electron.exe");
  const target = path.join(context.appOutDir, "RehaLens-Clinical.exe");

  if (fs.existsSync(source) && !fs.existsSync(target)) {
    fs.renameSync(source, target);
  }
};
