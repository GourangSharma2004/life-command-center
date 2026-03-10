# Life Command Center

A personal productivity desktop app to manage your habits, goals, reminders, schedule, and notes — all in one place. Built with Tauri + React + TypeScript, fully offline with no backend required.

---

## Download & Install

Go to the [Releases](../../releases) page and download the file for your OS.

### Mac Users
1. Download the `.dmg` file (ARM = Apple Silicon M1/M2/M3, x86 = Intel Mac)
2. Open the `.dmg` and drag the app to your **Applications** folder
3. On first launch, if you see *"can't be opened because Apple cannot check it for malicious software"*:
   - Go to **System Settings → Privacy & Security**
   - Scroll down and click **"Open Anyway"**

### Windows Users
1. Download the `.exe` or `.msi` installer
2. If Windows SmartScreen blocks it, click **"More info"** → **"Run anyway"**
3. Follow the installer steps

---

## For Developers

Clone the repo and run locally:

```bash
# Install dependencies
npm install

# Start dev server (hot reload)
npm run tauri dev
```

**Requirements:**
- Node.js LTS
- Rust (install from https://rustup.rs)

---

## Releasing a New Version

Tag a commit to trigger the GitHub Actions build for all platforms:

```bash
git tag v1.0.0
git push origin v1.0.0
```

This automatically builds `.dmg` (Mac ARM + Intel) and `.exe`/`.msi` (Windows) and creates a GitHub Release with all files attached.

---

## Tech Stack

- **Tauri v2** — native desktop shell (Rust)
- **React 18** — UI framework
- **TypeScript** — type safety
- **Vite** — build tool & dev server
- **Zustand** — state management with localStorage persistence
- **TailwindCSS** — styling
- **Framer Motion** — animations

---

*Made by The Gourang Sharma*
