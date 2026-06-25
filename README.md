# RehaLens

Version: v0.8.0  
Release Date: 2026-06-16  
Created by: Shoma Okano  
Status: Clinical validation phase  

## Purpose
RehaLens is a rehabilitation clinical support tool designed to organize patient information using the ICF framework.

## Current Scope
- ICF visualization
- Activity limitation organization
- Body function/structure factor extraction
- Clinical reasoning support

## Development Note
This version is intended for internal clinical validation and prototype evaluation.

## Windows Standalone App

RehaLens can be packaged as an Electron desktop app so hospital PCs can launch it by double-clicking `RehaLens.exe`. The app loads `index.html`, `styles.css`, `app.js`, `src/`, `rules/`, and `assets/` from bundled local files. It does not require VSCode, Python, Node.js, GitHub Pages, a local server, ZIP direct opening, or an internet connection on the target Windows PC.

### Development Startup

Install dependencies once on the development machine:

```bash
npm install
```

Start the desktop app:

```bash
npm start
```

### Windows Build

Create a Windows desktop app distribution:

```bash
npm run build
```

The output is created under `dist/win-unpacked/`. Distribute the whole `win-unpacked` folder to the hospital PC. The user launches RehaLens by double-clicking `RehaLens.exe` inside that folder; no ZIP direct opening workflow or local web server is needed after distribution.

If a single-file portable exe is required later, `npm run build:portable` keeps the electron-builder portable target available. The default `npm run build` is the stable folder distribution because it avoids installer tooling and is easier to validate on locked-down hospital PCs.

### Patient Data Storage

RehaLens stores patient ID management data, assessment data, and manual display order data in Chromium `localStorage` inside Electron's local app data area. On Windows this is stored under the current Windows user's application data for RehaLens, normally:

```text
%APPDATA%\RehaLens
```

Data remains on the local PC user profile and is not sent outside the machine by RehaLens.

### Offline And Privacy Policy

- RehaLens uses bundled local files only.
- CDN, Google Fonts, analytics, tracking, and external API calls are not used.
- Electron blocks HTTP, HTTPS, WebSocket, and FTP requests from the app window.
- External links and new windows are blocked.
- Patient information and evaluation information are not transmitted externally by the app.

### Hospital PC Startup

1. Copy the generated `dist/win-unpacked` folder to the Windows PC.
2. Disconnecting from the network is allowed; the app is designed to work offline.
3. Double-click `RehaLens.exe` in the copied folder.
4. Enter patient information and assessment batteries.
5. Use the patient ID manager to save and reload local assessment data.

### Troubleshooting

- If Windows SmartScreen appears, choose the organization-approved option to run the trusted internal app.
- If saved data is not visible, confirm that the same Windows user account is being used. `localStorage` is stored per user profile.
- If the app window is too small, enlarge the window or use at least a 1366 x 768 display. The main panels scroll when content exceeds the screen height.
- If the executable does not start, rebuild with `npm install` followed by `npm run build` on the development machine.
- If hospital security software blocks the app, allow the internally distributed `RehaLens.exe`; no internet access permission is required.
