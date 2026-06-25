const asar = require("@electron/asar");
const { downloadArtifact } = require("@electron/get");
const extract = require("extract-zip");
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const electronVersion = "31.7.7";
const electronCacheDir = path.join(rootDir, ".electron-cache");
const electronDistDir = path.join(electronCacheDir, `electron-v${electronVersion}-win32-x64`);
const buildDir = path.join(rootDir, ".build");
const appStageDir = path.join(buildDir, "app");
const outDir = path.join(rootDir, "dist", "win-unpacked");

const files = ["index.html", "styles.css", "app.js", "main.js", "preload.js", "README.md", "CHECKLIST.md"];
const dirs = ["assets", "rules", "src"];

async function ensureWindowsElectron() {
  if (fs.existsSync(path.join(electronDistDir, "electron.exe"))) return;

  fs.mkdirSync(electronDistDir, { recursive: true });
  const zipPath = await downloadArtifact({
    version: electronVersion,
    artifactName: "electron",
    platform: "win32",
    arch: "x64",
    cacheRoot: electronCacheDir
  });

  fs.rmSync(electronDistDir, { recursive: true, force: true });
  fs.mkdirSync(electronDistDir, { recursive: true });
  await extract(zipPath, { dir: electronDistDir });
}

function copyAppFiles() {
  fs.rmSync(appStageDir, { recursive: true, force: true });
  fs.mkdirSync(appStageDir, { recursive: true });

  for (const file of files) {
    fs.copyFileSync(path.join(rootDir, file), path.join(appStageDir, file));
  }

  for (const dir of dirs) {
    fs.cpSync(path.join(rootDir, dir), path.join(appStageDir, dir), {
      recursive: true,
      filter: source => !source.endsWith(".DS_Store")
    });
  }

  fs.writeFileSync(path.join(appStageDir, "package.json"), JSON.stringify({
    name: "rehalens-clinical",
    productName: "RehaLens Clinical",
    version: "0.8.0",
    main: "main.js",
    private: true
  }, null, 2));
}

async function build() {
  await ensureWindowsElectron();

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.cpSync(electronDistDir, outDir, { recursive: true });

  const electronExe = path.join(outDir, "electron.exe");
  const rehaLensExe = path.join(outDir, "RehaLens-Clinical.exe");
  if (fs.existsSync(electronExe)) fs.renameSync(electronExe, rehaLensExe);

  copyAppFiles();

  const resourcesDir = path.join(outDir, "resources");
  fs.mkdirSync(resourcesDir, { recursive: true });
  await asar.createPackage(appStageDir, path.join(resourcesDir, "app.asar"));

  console.log(`Built ${rehaLensExe}`);
}

build().catch(error => {
  console.error(error);
  process.exit(1);
});
