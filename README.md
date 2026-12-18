# Typeblind

> Adaptive touch-typing trainer — typeblind.com

Typeblind is a fork of [keybr.com](https://github.com/aradzie/keybr.com) with:
1. A new **Apple-style design system** (two themes: *Typeblind Light* and *Typeblind Dark*)
2. A **complete rebrand** — every `keybr` reference renamed to `typeblind`
   across all 53 internal packages, imports, configs, docs, and deployment scripts

## What changed vs keybr.com

### Design
| Area | Change |
|---|---|
| Themes | Two new themes: `apple-light` + `apple-dark` (default) |
| Font | SF Pro / system-UI stack (no web-font download needed) |
| Buttons | Rounded pill, semibold, no uppercase — Apple HIG |
| Text fields | Continuous corner radius, accent glow on focus |
| Keyboard UI | Drop-shadow, smooth key-press transitions |
| Typography | Tighter tracking (-0.025em), antialiased, reduced-motion support |

### Full rebrand (this pass)
- All **53** `packages/keybr-*` directories renamed to `packages/typeblind-*`
- All `@keybr/*` npm workspace package names/imports → `@typeblind/*` (verified
  via a clean `npm install` + `npm run compile`, 70/70 packages)
- Deployment scripts, systemd units, nginx site configs, CLI binary name,
  webpack bundle names, ESLint plugin — all renamed
- All translation files (~100 languages) and docs updated
- The phonetic-model `.data` files carry a nine-byte format signature. It read
  `keybr.com` upstream and now reads `typeblind`. The two names are the same
  length, so rewriting it shifted nothing else in the files — verified byte for
  byte against a backup, and by loading every model and generating words.

  **This signature is not decoration.** `readSignature()` in
  `typeblind-phonetic-model/lib/transitiontable.ts` compares it byte for byte
  and throws `DataError` on a mismatch, so the constant and the 33 asset files
  must always be changed together. (An earlier revision of this file claimed the
  string was "not read by any loader code" — it was, and still is.)

- The `.ttf` whitespace fonts are **deliberately left untouched**: their
  `keybr.com` string is a copyright notice in a third-party font, not our
  branding. It does not reach the browser either — the served `woff2` files
  carry none of it.

### Bugs found & fixed along the way
- `packages/typeblind-chart/lib/dist/` was **missing entirely** from the repo
  (7 files: the statistics-distribution module used by comparison charts).
  Restored from the upstream keybr.com repo and verified the data against the
  original test assertions (`751`/`1001` array lengths matched exactly).
- `ThemeSwitcher.tsx`'s `ColorMenu` passed the wrong argument to `onSelect`
  (whole option object instead of its `.value`) — TypeScript compile error.
- `NavMenu.module.less`'s `.item` rule was empty (comment-only), which some
  CSS-modules compilers strip entirely, breaking the `styles.item` export.
- `.gitignore`'s `.env*` pattern was also silently excluding `.env.example`
  from version control.
- `DATABASE_CLIENT` had no default suited for local dev (defaults to `mysql`);
  `.env`/`.env.example` now default to `sqlite` with a relative file path.
- `package.json` used Unix-only `env VAR=x` syntax in scripts, which fails on
  Windows cmd/PowerShell — switched to `cross-env` (added as a real
  devDependency, not just documented as a global install).

## Quick start (local development)

```bash
# 1. Install
npm install

# 2. Copy env (already defaults to sqlite — no DB server needed)
cp .env.example .env
# Edit .env — set SESSION_SECRET at minimum:
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. Build & run
npm run compile
npm run build-dev
npm run start
```

App runs at **http://localhost:3000**

### Fast iteration loop
```bash
# Terminal 1 — rebuilds CSS/JS on change
npm run watch
# Terminal 2 — the server
npm run start
```

### Native module note
`better-sqlite3` needs a compiled native binary. `npm install` fetches a
prebuilt one automatically on first install (no compiler needed) as long as
you have normal internet access. If it ever falls back to compiling from
source and fails, install a C++ toolchain: on Windows, "Desktop development
with C++" via Visual Studio Build Tools + Python 3; on macOS, `xcode-select
--install`; on Linux, `build-essential` + `python3`.

## Docker

```bash
docker-compose up --build
```

## Theme preview

The two Typeblind themes appear **first** in the theme picker in the sidebar,
and are the default for new visitors (no cookie).

| Theme ID | Based on |
|---|---|
| `apple-light` | iOS 17 / macOS Sonoma light — `#F2F2F7` bg, `#007AFF` accent |
| `apple-dark`  | iOS 17 / macOS Sonoma dark — `#1C1C1E` bg, `#0A84FF` accent |

## License

GPL-3 (same as keybr.com upstream)
