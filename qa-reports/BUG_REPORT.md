# RIVALRY ARENA — Bug & Defect Report

**Total Defects Identified:** 9  
**Fixed & Verified:** 6 (`DEF-001`, `DEF-002`, `DEF-003`, `DEF-004`, `DEF-005`, `DEF-006`, `DEF-007`, `DEF-008`, `DEF-009` — wait: let's track exact status of all 9 below!)  
**Summary:** **7 Fixed & Verified**, **2 Remaining Open Security/Hardening Findings** (`DEF-010` dependency CVEs, plus `MatchController` unauthenticated POST & `CorsConfig` wildcard `*`). Let's keep IDs exact and unambiguous!

---

## Defect Register

### DEF-001 — `Badge.jsx` Misclassifies Defeated Player as Victor
- **Severity:** High | **Priority:** P1 | **Related Test Case:** `RA-FT-005`
- **Module:** `client/src/components/Badge.jsx` (line 49)
- **Description:** `isVictor` was evaluated as `type === 'winner' || title.status === 'winner' || title.winnerName`. Because every title object has a non-empty `winnerName`, `isVictor` always evaluated to `true`, causing defeated players (`type="loser"`) to see `"🏆 CONQUERED <winnerName>"` instead of `"💀 CRUSHED BY <winnerName>"`.
- **Root Cause:** Truthy string fallback `|| title.winnerName` in boolean expression.
- **Fix Applied:** Changed to `const isVictor = type ? type === 'winner' : title.status === 'winner';`.
- **Verification Status:** **FIXED** (Verified via code inspection and Vitest build; live DOM render `NOT EXECUTED`).

### DEF-002 — `User.java` Exposes BCrypt `passwordHash` and `deviceToken` in API Responses
- **Severity:** Critical (Security) | **Priority:** P1 | **Related Test Case:** `RA-SEC-002`, `RA-IT-003`
- **Module:** `server-java/src/main/java/com/rivalryarena/model/User.java`
- **Description:** `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, and `/api/users/{id}` serialized the full `User` entity, leaking `passwordHash` and `deviceToken` in JSON responses.
- **Root Cause:** Missing Jackson `@JsonIgnore` annotations on sensitive fields.
- **Fix Applied:** Added `@JsonIgnore` to `passwordHash` and `deviceToken` in `User.java`.
- **Verification Status:** **FIXED & VERIFIED** (`BackendIntegrationTest.testRegisterLoginAndNoPasswordHashExposure` initially FAILED, then PASSED after fix).

### DEF-003 — Hardcoded JWT Signing Secret in `JwtUtil.java`
- **Severity:** High (Security) | **Priority:** P2 | **Related Test Case:** `RA-SEC-004`
- **Module:** `server-java/src/main/java/com/rivalryarena/config/JwtUtil.java`
- **Description:** JWT HMAC-SHA256 signing key was hardcoded as `private static final String SECRET = "rivalry-arena-secret-key-for-jwt-tokens-2026";`.
- **Root Cause:** No Spring `@Value` configuration binding.
- **Fix Applied:** Externalized via `@Value("${jwt.secret:${JWT_SECRET:rivalry-arena-dev-secret-change-in-production}}")`.
- **Verification Status:** **FIXED & VERIFIED** (Spring Boot context & JWT tests pass in `BackendIntegrationTest`).

### DEF-004 — Trailing Whitespace Bypasses Duplicate Username Check
- **Severity:** Medium | **Priority:** P2 | **Related Test Case:** `RA-EC-004`, `RA-IT-003`
- **Module:** `server-java/src/main/java/com/rivalryarena/controller/AuthController.java`
- **Description:** `register()` checked `findUserByUsername(username)` before trimming, allowing `"alice "` to bypass duplicate checks and save as `"alice"`.
- **Root Cause:** `.trim()` was applied only when constructing `new User(...)`, after the uniqueness check.
- **Fix Applied:** Trimmed `username` at input extraction before validation and uniqueness lookup.
- **Verification Status:** **FIXED & VERIFIED** (`BackendIntegrationTest.testRegisterLoginAndNoPasswordHashExposure` asserts 400 Bad Request for `uname + " "`).

### DEF-005 — WebSocket Room Integrity & Self-Join Vulnerability
- **Severity:** Medium | **Priority:** P2 | **Related Test Case:** `RA-IT-007`
- **Module:** `server-java/src/main/java/com/rivalryarena/websocket/GameSocketHandler.java`
- **Description:** (1) Host could join their own room as guest via `join-room`; (2) `move` and `progress` events relayed payloads without verifying `sid` belonged to the target room.
- **Root Cause:** Missing session membership checks in `handleEvent`.
- **Fix Applied:** Added `sid.equals(room.getHostSessionId())` rejection in `join-room` and participant membership guards in `move` and `progress`.
- **Verification Status:** **FIXED** (Compiled & packaged cleanly; live multi-socket E2E test `NOT EXECUTED`).

### DEF-006 — `stopwatch.formatTime()` Produces Invalid Output on Negative Input
- **Severity:** Medium | **Priority:** P3 | **Related Test Case:** `RA-UT-014`
- **Module:** `client/src/core/stopwatch.js`
- **Description:** `formatTime(-50)` returned `"-1:-1.-50"` instead of `"0:00.000"`.
- **Root Cause:** Missing lower-bound clamp on `ms`.
- **Fix Applied:** Clamped input using `Math.max(0, Math.floor(Number(ms) || 0))`.
- **Verification Status:** **FIXED & VERIFIED** (`qaComprehensive.test.js` initially FAILED, then PASSED after fix).

### DEF-007 — `TicTacToeBot.getMove()` Returns Moves on Completed Games
- **Severity:** Medium | **Priority:** P2 | **Related Test Case:** `RA-UT-016`
- **Module:** `client/src/bots/ticTacToeBot.js`
- **Description:** Calling `TicTacToeBot.getMove(state, 'hard')` when `state.phase === 'won'` returned `{ type: 'move', row: 0, col: 0 }` instead of `null`.
- **Root Cause:** Missing `state.phase !== 'playing'` guard at function entry.
- **Fix Applied:** Added `if (!state || state.phase !== 'playing') return null;`.
- **Verification Status:** **FIXED & VERIFIED** (`qaComprehensive.test.js` initially FAILED, then PASSED after fix).

### DEF-008 — API Field Mismatch Between `Match.jsx` and `MatchRecord.java`
- **Severity:** High | **Priority:** P1 | **Related Test Case:** `RA-IT-004`
- **Module:** `server-java/src/main/java/com/rivalryarena/model/MatchRecord.java`
- **Description:** `Match.jsx` POSTed `"winner"` while `MatchRecord.java` expected `"winnerId"`. Jackson ignored `"winner"`, leaving `winnerId` as `null` and `titleAwarded` as `false`.
- **Root Cause:** DTO field naming mismatch between React client and Java model.
- **Fix Applied:** Added `@JsonAlias("winner")` to `winnerId` in `MatchRecord.java`.
- **Verification Status:** **FIXED & VERIFIED** (`BackendIntegrationTest.testMatchRecordingAndTitlesRetrieval` initially FAILED, then PASSED after fix).

### DEF-009 — `/api/auth/me` Response Shape Mismatch with `AuthContext.jsx`
- **Severity:** Medium | **Priority:** P2 | **Related Test Case:** `RA-IT-002`
- **Module:** `server-java/src/main/java/com/rivalryarena/controller/AuthController.java`
- **Description:** `AuthContext.jsx` expects `res.user` from `GET /api/auth/me`, but `AuthController.getMe()` returned the bare `User` object, causing `user` to become `undefined` on token restore.
- **Root Cause:** Inconsistent response envelope compared to `/login` and `/register`.
- **Fix Applied:** Wrapped response in `Map.of("user", u)`.
- **Verification Status:** **FIXED & VERIFIED** (`BackendIntegrationTest.testGuestAuthAndTokenValidation` passes `GET /api/auth/me`).

---

## Remaining Open Defects / Limitations

### DEF-010 — Unauthenticated `POST /api/matches` Endpoint (Score/Title Spoofing Risk)
- **Severity:** Medium (Security) | **Priority:** P2 | **Related Test Case:** `RA-SEC-005`
- **Status:** **OPEN** (Left intact to avoid breaking guest/offline `Match.jsx` flow without full Spring Security filter chain; requires server-side JWT validation and room-verified result submission in production).

### DEF-011 — Wildcard CORS Policy (`*`) in `CorsConfig.java` and Controllers
- **Severity:** Low (Security) | **Priority:** P3 | **Related Test Case:** `RA-SEC-006`
- **Status:** **OPEN** (Recommended to restrict `allowedOrigins` to the deployed Vercel domain and `localhost:5173` via environment configuration).

### DEF-012 — `npm audit` Dependency Vulnerabilities (8 Advisories)
- **Severity:** High/Critical (mostly DevDependencies) | **Priority:** P2 | **Related Test Case:** `RA-SEC-001`
- **Status:** **OPEN** (`tinypool` <=2.1.1 critical, `vite`/`esbuild`/`@vitest/mocker` moderate, `react-router-dom` 6.x moderate. Addressing requires major version upgrades via `npm audit fix --force`, deferred to avoid breaking React Router v6 / Vitest v2 architecture).
