# RIVALRY ARENA — Future Scope & Roadmap

---

## 1. Short-Term Future Scope (1–4 Weeks)

| Feature Name | Description | Benefit to Rivalry Arena | Priority | Difficulty |
|---|---|---|---|---|
| **Playwright E2E Browser Suite** | Automated Chromium/Edge/Firefox tests covering Lobby room creation, 2-tab WebSocket sync, Memory 2D flips, and mobile viewports. | Closes the UI/UX, Compatibility, and WebSocket E2E testing gaps identified in this QA report. | High | Medium |
| **JWT Enforcement on `/api/matches`** | Require valid Bearer JWT on `POST /api/matches` and verify the caller is one of the match `players`. | Eliminates `DEF-010` score/title spoofing vulnerability. | High | Easy |
| **CORS Origin Lock-Down** | Replace `@CrossOrigin(origins = "*")` with `CLIENT_ORIGIN` env variable. | Eliminates `DEF-011` cross-origin exposure in production. | Medium | Easy |
| **Dependency Major Upgrades** | Upgrade `react-router-dom` to v7.18+ and `vitest` to v5+ with regression testing. | Resolves the 8 advisories reported by `npm audit`. | Medium | Medium |

---

## 2. Mid-Term Future Scope (1–3 Months)

| Feature Name | Description | Benefit to Rivalry Arena | Priority | Difficulty |
|---|---|---|---|---|
| **Server-Authoritative Move Validation** | Run move legality and win detection on the Java Spring Boot server for online 1v1 rooms instead of pure client-trust relay. | Prevents modified clients from sending illegal moves or fake win claims over WebSocket. | High | Hard |
| **Spectator Mode & Match Replays** | Allow friends to watch live 4-letter rooms read-only and replay past matches step-by-step using the existing move Stack. | Leverages existing `Stack` DSA architecture for interactive replay & academic demos. | Medium | Medium |
| **Progressive Web App (PWA) Support** | Add `manifest.json` and Service Worker caching for offline mobile play. | Enables instant home-screen installation on Android/iOS for Pass-and-Play & Solo puzzles. | Medium | Easy |
| **WCAG 2.1 AA Accessibility Pass** | Add ARIA live regions for turn changes, focus rings on game boards, and keyboard-only Minesweeper/Connect Four controls. | Ensures full keyboard and screen-reader usability. | Medium | Medium |

---

## 3. Long-Term Future Scope (3–6+ Months)

| Feature Name | Description | Benefit to Rivalry Arena | Priority | Difficulty |
|---|---|---|---|---|
| **ELO / Glicko-2 Ranked Matchmaking** | Automated skill-based matchmaking queue pairing players of similar rating without needing 4-letter room codes. | Expands 1v1 Arena beyond private friend invites into competitive matchmaking. | Medium | Hard |
| **Opt-In Cloud Sync for Personal Bests** | Sync `personalBestStorage` and `matchHistoryStorage` to MongoDB Atlas when authenticated, keeping local-first speed. | Preserves user progress across desktop and mobile browsers. | Low | Medium |
| **Tournament Bracket Engine** | 4-player / 8-player knockout bracket generator powered by a Binary Tree / Queue DSA visualizer. | Adds a new DSA structure (Trees) and multi-player tournament excitement. | Low | Hard |
