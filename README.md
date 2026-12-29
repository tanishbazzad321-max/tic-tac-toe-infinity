<div align="center">

<img src="./docs/hero_banner.png" alt="Tic Tac Toe Infinity — Liquid Glass Edition" width="100%" />

# Tic Tac Toe Infinity ∞

**The classic strategy game, reborn in Liquid Frosted Glass with an Unbeatable AI, living FIFO boards, true Dark AMOLED mode, and zero ads forever.**

[![Expo SDK 54](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native 0.81](https://img.shields.io/badge/React%20Native-0.81%20New%20Arch-61DAFB?style=for-the-badge&logo=react&logoColor=0B1120)](https://reactnative.dev)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-5.9%20Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tests Passing](https://img.shields.io/badge/Tests-20%2F20%20Passing-10B981?style=for-the-badge&logo=jest&logoColor=white)](#automated-verification)
[![WCAG AA](https://img.shields.io/badge/Contrast-WCAG%20AA%20Verified-38BDF8?style=for-the-badge)](#curated-glass-themes)
[![License: MIT](https://img.shields.io/badge/License-MIT-F4C95D?style=for-the-badge)](./LICENSE)

**100% Free · Zero Ads · Zero IAP · Zero Login · 100% Offline-First · Signed APK & AAB**

</div>

---

## Why Tic Tac Toe Infinity?

Traditional Tic Tac Toe gets solved into boring draws within minutes. **Tic Tac Toe Infinity** keeps every single match razor-sharp, tense, and alive through **Fade Last Leap**:

- Every player owns a **FIFO queue** of active marks (`3` on `3×3`, `4` on `5×5` & `7×7`).
- Placing a mark beyond the cap **dissolves your oldest mark** — telegraphed in advance with a pulsing amber dashed rim **and** a non-color `NEXT` hourglass badge.
- **Win-Before-Fade Priority:** If your move completes a winning line *using* the mark about to fade, **you win immediately** before the fade triggers.

---

## Live Screenshots

### Mandatory Core Theme Trio — Instant 1-Tap Switching

<div align="center">
<table>
  <tr>
    <td align="center"><b>Crystal Light</b></td>
    <td align="center"><b>Obsidian Dark</b></td>
    <td align="center"><b>Dark AMOLED (<code>#000000</code>)</b></td>
  </tr>
  <tr>
    <td><img src="./docs/screenshots/home_light.png" width="240" alt="Crystal Light theme Home Screen" /></td>
    <td><img src="./docs/screenshots/home_dark.png" width="240" alt="Obsidian Dark theme Home Screen" /></td>
    <td><img src="./docs/screenshots/home_amoled.png" width="240" alt="Dark AMOLED pure black Home Screen" /></td>
  </tr>
</table>
</div>

### Infinite Gameplay, Winning Beam & Free Cosmetics Vault

<div align="center">
<table>
  <tr>
    <td align="center"><b>Fade Last Leap (3×3)</b></td>
    <td align="center"><b>Winning Beam + Toasts</b></td>
    <td align="center"><b>AMOLED 5×5 Grid</b></td>
    <td align="center"><b>6 Curated Glass Themes</b></td>
  </tr>
  <tr>
    <td><img src="./docs/screenshots/game_infinite_3x3.png" width="190" alt="Infinite 3x3 board with active fade warning badges" /></td>
    <td><img src="./docs/screenshots/game_winning_beam.png" width="190" alt="Luminous winning beam with sparkle particles and toast" /></td>
    <td><img src="./docs/screenshots/game_amoled_5x5.png" width="190" alt="Dark AMOLED 5x5 Infinite board" /></td>
    <td><img src="./docs/screenshots/vault_themes.png" width="190" alt="Free Vault showing 6 curated liquid glass themes" /></td>
  </tr>
</table>
</div>

---

## Core Features

| Pillar | Highlights |
| :--- | :--- |
| **Liquid Glassmorphic UI** | Multi-tier frosted glass (`expo-blur` + web backdrop blur), `1px` specular rim lighting, inner top-edge highlights, animated SVG radial-gradient aurora orbs, color-tinted elevation shadows, and `Plus Jakarta Sans` with `tabular-nums`. |
| **6 Curated Glass Themes** | Zero bloat — only the best themes, led by mandatory **Crystal Light**, **Obsidian Dark**, and **Dark AMOLED** (true `#000000` OLED canvas), plus **Ocean Breeze**, **Sunset Prism**, and **Emerald Gold**. All **WCAG AA** verified. |
| **Game Modes & Boards** | **Classic** (`3×3`, Connect 3) · **Infinite — Fade Last Leap** (`3×3` Max 3 / `5×5` Connect 4 Max 4 / `7×7` Connect 4 Max 4) with synchronous frame-1 layout, turn caps (`60`/`100`), and mutual draw offers after 20 moves. |
| **Unbeatable AI Engine** | **Easy** · **Medium** · **Hard (Unbeatable)**: Exhaustive full-depth Minimax with Alpha-Beta + Transposition Table on Classic `3×3`, FIFO-aware Deep Alpha-Beta on Infinite `3×3`, and `<400ms` Iterative Deepening on `5×5` & `7×7`. |
| **Tactile Audio & Haptics** | **3 procedurally synthesized WAV sound packs** (*Crystal Glass*, *Soft Synth*, *Arcade Pulse*) powered by `expo-audio`, paired with precision `expo-haptics` feedback. |
| **100% Free Progression** | Local MMKV profile with editable nickname & Player Tag, XP rings, **12 categorized achievements**, deterministic **offline Daily & Weekly challenges**, idempotent reward claims, anti-farm guard (`≥ 4` moves), and checksummed **Backup / Restore Save Codes** (`TTTI1.<crc>.<b64>`). |
| **Free Cosmetics Vault** | Unlock and equip **6 Themes**, **4 Board Styles**, **5 Geometric X/O Mark Styles**, **8 Vector Avatars**, **5 Glass Frame Rings**, **3 Sound Packs**, and **3 Win Effects** — strictly through play. |
| **Anonymous Online Hub** | Optional Supabase integration with zero login UI (silent anonymous `auth.uid()`), 6-char Private Rooms, Quick Match, 30s turn timer, 45s reconnect grace period, preset quick-reaction emotes, RLS 3-table schema, and server-side Edge Function move validation. |
| **Accessibility First** | Verified `≥ 4.5:1` contrast across all 6 themes, screen-reader labels & hints on every tile, non-color dashed `NEXT` fade badges, distinct X/O silhouettes, and live **Reduced Motion** + **3D Tilt** toggles. |

---

## Curated Glass Themes

Instead of cluttering settings with redundant palettes, **Tic Tac Toe Infinity** ships **6 hand-tuned flagship themes** with instant 1-tap switching from Home for the core trio:

| Theme | Mode | Signature Palette | Highlights |
| :--- | :--- | :--- | :--- |
| **Crystal Light** | Light *(Mandatory)* | `#EDF5FF` · `#0369A1` · `#E11D48` | Airy frosted daylight glass with high-contrast slate typography |
| **Obsidian Dark** | Dark *(Mandatory)* | `#0D152B` · `#38BDF8` · `#FB7185` | Default deep slate aurora glass with luminous cyan/rose glow |
| **Dark AMOLED** | OLED *(Mandatory)* | `#000000` · `#22D3EE` · `#FF5C8D` | True `#000000` black pixels, razor-sharp hairline rims, battery-friendly |
| **Ocean Breeze** | Signature | `#07314A` · `#5EEAD4` · `#FDBA74` | Deep coastal aqua refraction paired with warm pearl-coral |
| **Sunset Prism** | Signature | `#33143D` · `#67E8F9` · `#FBBF24` | Twilight plum aurora lit by golden amber & ice-cyan highlights |
| **Emerald Gold** | Signature | `#092B21` · `#5EEAD4` · `#F4C95D` | Luxury jewel-toned emerald glass with champagne-gold specular rims |

---

## Unbeatable AI Architecture

The AI shares the **exact same deterministic rule engine** (`src/engine/rules.ts`) as Local 2P and the Online Edge Function — zero divergent logic.

| Mode & Board | Algorithm (`src/engine/ai.ts`) | Budget | Guarantee |
| :--- | :--- | :--- | :--- |
| **Classic `3×3` Hard** | Full-depth Negamax + Alpha-Beta + Transposition Table | `< 5 ms` | **Mathematically unbeatable** (exhaustively verified: **0 losses** as `X` and as `O` across every reachable state!) |
| **Infinite `3×3` Hard** | Iterative Deepening Alpha-Beta + FIFO-ordered Transposition Table + Win-Before-Fade | `≤ 280 ms` | Reaches deep tactical horizons (up to 11 plies) knowing exact mark-expiry order |
| **Infinite `5×5` & `7×7` Hard** | Active-Region Move Ordering (Chebyshev `≤ 2`) + Killer/History Heuristics + Iterative Deepening | `≤ 380 ms` | Strictly `< 500 ms` with non-blocking async UI scheduling; scores durable vs. fading threats & double forks |

---

## Exact Turn Sequence & Architecture

```mermaid
flowchart LR
    A["Tap Empty Cell"] --> B["Validate Bounds & Turn"]
    B --> C["Place Mark + Push to Player FIFO Queue"]
    C --> D{"Winning Line?<br/>(Before Fade!)"}
    D -- "Yes" --> E["Status: WON<br/>Luminous Beam + XP"]
    D -- "No" --> F{"Queue > maxMarks?"}
    F -- "Yes" --> G["Pop & Fade Oldest Mark"]
    F -- "No" --> H{"Draw / Turn Cap?"}
    G --> H
    H -- "Yes" --> I["Status: DRAW"]
    H -- "No" --> J["Switch Turn"]
```

### Project Structure

```text
tic-tac-toe-infinity/
├── app/                     # Expo Router v6 typed screens
├── src/
│   ├── engine/              # Pure deterministic rules, win cache, unbeatable AI & unit tests
│   ├── theme/               # Semantic glass tokens, 6 curated themes, WCAG helpers, ThemeProvider
│   ├── config/              # Free cosmetics, 12 achievements, challenge pools, i18n (EN/ES/HI/JA)
│   ├── storage/             # MMKV wrapper, progression reducer, challenge seeder, save codec
│   ├── audio/               # expo-audio sound manager (3 WAV packs) & expo-haptics wrapper
│   ├── online/              # Optional anonymous Supabase client & multiplayer service
│   ├── components/glass/    # AmbientBackdrop, GlassCard, GlassButton, GlassTile, WinningBeam...
│   └── features/            # home, game, profile, cosmetics, challenges, online, settings
├── supabase/
│   ├── migrations/          # 3-table RLS PostgreSQL schema with 24h TTL cleanup
│   └── functions/           # Authoritative submit-move Edge Function
├── assets/                  # App icon, adaptive icon, splash, favicon, 21 procedural WAV files
└── docs/                    # Hero banner & live mobile screenshots
```

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run on Expo Go / Dev Client / Web
npx expo start
# or:
npx expo start --web
```

### Optional Online Multiplayer Setup

The app works **100% offline out of the box**. To enable live rooms and Quick Match:

1. Create a Supabase project and run [`supabase/migrations/001_online_multiplayer.sql`](./supabase/migrations/001_online_multiplayer.sql).
2. Enable **Anonymous Sign-Ins** in Supabase Auth settings.
3. Deploy the Edge Function: `supabase functions deploy submit-move`.
4. Copy `.env.example` to `.env` and populate `EXPO_PUBLIC_SUPABASE_URL` & `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

---

## Automated Verification

```bash
npx tsc --noEmit   # Strict TypeScript check (0 errors)
npm test           # Jest + React Native Testing Library (4 suites, 20 tests)
```

Test coverage includes:
- Classic `3×3` horizontal/vertical/diagonal wins, full-board draws, and illegal move rejection
- Infinite `3×3`, `5×5`, `7×7` FIFO limits, fade preview index, **win-before-fade priority**, turn-cap draws (`60`/`100`), and mutual Draw Offer (`≥ 20` moves)
- Exhaustive **unbeatability proof** for Hard AI on Classic `3×3` (0 losses as `X` and `O`)
- Infinite AI fade awareness, threat blocking, and `< 500 ms` runtime budget on `7×7`
- **WCAG AA contrast (`≥ 4.5:1`)** verified across all 6 themes + pure `#000000` AMOLED check
- First-load rendering tests for `5×5` (`25` tiles) and `7×7` (`49` tiles), screen-reader labels, Reduced Motion, and non-color `NEXT` fade badges
- Progression idempotency, anti-restart-farm guard (`< 4` moves = `0 XP`), and checksummed Backup/Restore Save Code tamper detection

---

## Building Signed Android APK & AAB

```bash
# 1. Generate native Android project
npx expo prebuild --platform android --clean

# 2. Export your release keystore env vars (never commit your .keystore!)
export TTTI_STORE_FILE=/path/to/your-release.keystore
export TTTI_STORE_PASSWORD=your_store_password
export TTTI_KEY_ALIAS=your_key_alias
export TTTI_KEY_PASSWORD=your_key_password

# 3. Compile both installable APK & Play Store AAB (arm64-v8a + armeabi-v7a)
cd android
./gradlew assembleRelease bundleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a
```

Outputs:
- **APK (Direct Install):** `android/app/build/outputs/apk/release/app-release.apk`
- **AAB (Google Play):** `android/app/build/outputs/bundle/release/app-release.aab`

### Direct Downloads (`arm64-v8a` + `armeabi-v7a`, Signed)

- **[Download APK — `TicTacToeInfinity-v1.0.0.apk` (50.2 MB)](https://github.com/tanishbazzad321-max/tic-tac-toe-infinity/raw/releases/TicTacToeInfinity-v1.0.0.apk)** — direct Android install
- **[Download AAB — `TicTacToeInfinity-v1.0.0.aab` (38.5 MB)](https://github.com/tanishbazzad321-max/tic-tac-toe-infinity/raw/releases/TicTacToeInfinity-v1.0.0.aab)** — Google Play App Bundle
- [View Release `v1.0.0` Notes & SHA-256 Checksums](https://github.com/tanishbazzad321-max/tic-tac-toe-infinity/releases/tag/v1.0.0)

---

## License

Released under the [MIT License](./LICENSE). Free to play, study, fork, and customize — **zero ads, forever**.
