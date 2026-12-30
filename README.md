<div align="center">

<img src="./docs/hero_banner.png" alt="Tic Tac Toe Infinity — Liquid Glass Edition" width="100%" />

# Tic Tac Toe Infinity ∞

**Architectural frosted-glass Tic Tac Toe with an Unbeatable AI, living FIFO boards, true Dark AMOLED mode, Infinity Coins, 32 tiered achievements, and zero ads forever.**

[![Version 1.1.0](https://img.shields.io/badge/Release-v1.1.0-38BDF8?style=for-the-badge)](https://github.com/tanishbazzad321-max/tic-tac-toe-infinity/releases/tag/v1.1.0)
[![Expo SDK 54](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native 0.81](https://img.shields.io/badge/React%20Native-0.81%20New%20Arch-61DAFB?style=for-the-badge&logo=react&logoColor=0B1120)](https://reactnative.dev)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-5.9%20Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tests Passing](https://img.shields.io/badge/Tests-21%2F21%20Passing-10B981?style=for-the-badge&logo=jest&logoColor=white)](#automated-verification)
[![License: MIT](https://img.shields.io/badge/License-MIT-F4C95D?style=for-the-badge)](./LICENSE)

### Direct Downloads (`arm64-v8a` + `armeabi-v7a`, Signed — `v1.1.0`)

**[⬇ Download APK (`TicTacToeInfinity-v1.1.0.apk`)](https://github.com/tanishbazzad321-max/tic-tac-toe-infinity/raw/releases/TicTacToeInfinity-v1.1.0.apk)** &nbsp;·&nbsp; **[⬇ Download AAB (`TicTacToeInfinity-v1.1.0.aab`)](https://github.com/tanishbazzad321-max/tic-tac-toe-infinity/raw/releases/TicTacToeInfinity-v1.1.0.aab)** &nbsp;·&nbsp; **[Release Notes](https://github.com/tanishbazzad321-max/tic-tac-toe-infinity/releases/tag/v1.1.0)**

*100% Free · Zero Ads · Zero IAP · Zero Login · Offline-First*

</div>

---

## Live Screenshots (`v1.1.0` — Aurora-Free Architectural Glass)

### Mandatory Core Theme Trio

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

### Boutique Vault Showroom, Challenges, Rooms & Gameplay

<div align="center">
<table>
  <tr>
    <td align="center"><b>The Vault Showroom</b></td>
    <td align="center"><b>Daily, Weekly & 32 Badges</b></td>
    <td align="center"><b>Rooms & Coin Lobby</b></td>
    <td align="center"><b>Fade Last Leap (3×3)</b></td>
  </tr>
  <tr>
    <td><img src="./docs/screenshots/vault_themes.png" width="190" alt="Boutique Vault Showroom with macro theme photography" /></td>
    <td><img src="./docs/screenshots/challenges.png" width="190" alt="Tiered Daily, Weekly, and Extreme challenges with Coin rewards" /></td>
    <td><img src="./docs/screenshots/online_lobby.png" width="190" alt="Custom Rooms, Open Lobby, and Instant Coin Arena" /></td>
    <td><img src="./docs/screenshots/game_infinite_3x3.png" width="190" alt="Infinite 3x3 board with active fade warning badges" /></td>
  </tr>
</table>
</div>

---

## What's New in `v1.1.0`

- **Aurora-Free Architectural Themes:** Removed all aurora glow blobs from every theme and replaced them with crisp, restrained luxury palettes (*Crystal Light*, *Obsidian Dark*, *Dark AMOLED `#000000`*, *Nordic Fjord*, *Warm Dusk*, and *Emerald Reserve*) over a whisper-light precision drafting grid (pure black on AMOLED).
- **Boutique Vault Showroom:** Completely redesigned into a distinct gallery experience with a live inspection hero stage, **6 bespoke macro studio theme photographs**, rarity tiers (`STANDARD` → `LEGENDARY`), live soundboard preview, and dual unlock paths (**Badges OR free Infinity Coins**).
- **Free Infinity Coins Economy:** Earn coins strictly through gameplay — **Medium AI (`+40` Coins)** is tuned as the ideal coin farm, plus **Daily/Weekly Challenges**, **32 Achievements**, and optional **Coin Stake Matches** (`25`, `50`, `100`, `250`).
- **32 Tiered Achievements & Multi-Day Weekly Grinds:** Progression scales from **Low → Medium → High → Extreme**, including week-long endurance challenges and extreme endgame achievements like **50× & 100× victories on `7×7` vs Hard AI** (`+2,200` / `+4,000` Coins!).
- **Custom Rooms, Open Lobby & Setup Guide:** Expanded `online_rooms` schema & UI with custom **Room Names**, **Public Open Lobby browsing**, **6-char private code join**, **Coin Entry Stakes**, **Instant Offline Coin Arena**, and an expandable Supabase setup checklist.

---

## Core Architecture

```mermaid
flowchart LR
    A["Tap Empty Cell"] --> B["Validate Bounds & Turn"]
    B --> C["Place Mark + Push to FIFO Queue"]
    C --> D{"Winning Line?<br/>(Before Fade!)"}
    D -- "Yes" --> E["Status: WON<br/>Beam + XP + Coins + Stake"]
    D -- "No" --> F{"Queue > maxMarks?"}
    F -- "Yes" --> G["Pop & Fade Oldest Mark"]
    F -- "No" --> H{"Draw / Turn Cap?"}
    G --> H
    H -- "Yes" --> I["Status: DRAW"]
    H -- "No" --> J["Switch Turn"]
```

| Mode & Board | AI Algorithm (`src/engine/ai.ts`) | Budget | Guarantee |
| :--- | :--- | :--- | :--- |
| **Classic `3×3` Hard** | Full-depth Negamax + Alpha-Beta + Transposition Table | `< 5 ms` | **Mathematically unbeatable** (**0 losses** proven as `X` and `O`) |
| **Infinite `3×3` Hard** | Iterative Deepening Alpha-Beta + FIFO-ordered TT + Win-Before-Fade | `≤ 280 ms` | Deep tactical search aware of exact mark-expiry order |
| **Infinite `5×5` & `7×7` Hard** | Active-Region Ordering + Killer/History Heuristics + Iterative Deepening | `≤ 380 ms` | Strictly `< 500 ms` non-blocking async UI scheduling |

---

## Online Multiplayer Setup Details

The game plays **100% offline out of the box**. To enable live public & custom online rooms:

1. Create a free Supabase project and copy your **Project URL** (`EXPO_PUBLIC_SUPABASE_URL`).
2. Copy your **Public Anon Key** (`EXPO_PUBLIC_SUPABASE_ANON_KEY`).
3. Run [`supabase/migrations/001_online_multiplayer.sql`](./supabase/migrations/001_online_multiplayer.sql) in the SQL editor.
4. Enable **Anonymous Sign-Ins** in Supabase → Auth Settings (zero login UI required!).
5. Deploy the authoritative Edge Function: `supabase functions deploy submit-move`.
6. Put both keys into `.env` (see `.env.example`).

---

## Automated Verification

```bash
npx tsc --noEmit   # Strict TypeScript check (0 errors)
npm test           # Jest + RNTL (4 suites, 21 tests passing)
```

---

## License

Released under the [MIT License](./LICENSE). Free to play, study, fork, and customize — **zero ads, forever**.
