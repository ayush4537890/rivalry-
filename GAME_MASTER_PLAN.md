# RIVALRY ARENA — Master Game Plan, Rules, Execution Steps & Loophole Guards

**Architecture:** 100% Zero-Database Client-Side Pure JS Game Engines + `localStorage` Personal Bests & Match History  
**Total Catalog:** **10 Implemented Games** + **34 Planned Expansion Games**

---

## Part 1: Universal Execution Steps (For Every Game)

1. **Engine (`client/src/engines/<id>.js`):**
   - Implement `create(seed, options)`, `apply(state, action)`, `status(state)`, and `inspect(state)`.
   - Use `createRandom(seed)` (Mulberry32 PRNG) so boards are deterministic and replayable.
   - Guard `apply()` against `state.phase !== 'playing'` and out-of-bounds/illegal inputs.
2. **Bot AI (`client/src/bots/<id>Bot.js` for 1v1 games):**
   - Implement `getMove(state, difficulty)` for `'easy'`, `'medium'`, and `'hard'`.
   - **Mandatory Loophole Guard:** Always start with `if (!state || state.phase !== 'playing') return null;`.
3. **React View (`client/src/games/<Name>View.jsx`):**
   - Use bright Warm White (`#f8fafc` / `#ffffff`), Blue (`#2563eb` P1) vs. Red (`#dc2626` P2), and Flame Orange (`#ea580c`) accents.
   - No Undo/Redo buttons in match UI.
4. **Registration & Persistence:**
   - Register in `client/src/engines/registry.js`, `client/src/pages/Match.jsx`, `client/src/core/personalBestStorage.js`, and `client/src/components/DSAInspector.jsx`.
5. **Verification:**
   - Add unit + edge-case tests in `client/src/engines/__tests__/` and run `npm test` + `npm run build`.

---

## Part 2: Implemented Games (Games 1–10) — Rules & Loophole Guards

| # | Game | Mode | Core Rules | Loophole Guards Implemented |
|---|---|---|---|---|
| **1** | **Tic-Tac-Toe** | 1v1 | $3 \times 3$ grid; Blue `X` vs Red `O`; 3-in-a-row wins. | Rejects occupied/out-of-bounds cells; `ticTacToeBot` checks `phase === 'playing'` before returning moves. |
| **2** | **Connect Four** | 1v1 | $6 \times 7$ grid; discs drop to lowest open row; 4-in-a-row wins. | Rejects full columns (`stack.size >= 6`); localized 4-ray check prevents false diagonal wraps. |
| **3** | **Memory Card Flip** | 1v1 | Flip 2 cards; matching pair scores & grants extra turn. | `lockUntilMismatchResolved` prevents rapid-click freezes; self-heals on next click; bot halts while locked. |
| **4** | **Minesweeper Race** | 1v1 / Solo | Uncover all non-mine cells; 0-mine tiles cascade via BFS. | **First-click safety:** if turn 1 hits a mine, relocates mine to open corner and recalculates counts. |
| **5** | **Nim Battle** | 1v1 | 4 piles `[1,3,5,7]`; take $\ge 1$ token from 1 pile; last token wins. | Rejects `count < 1` or `count > piles[pile]`; Hard bot uses exact Nim-Sum XOR (`p1^p2^p3^p4`). |
| **6** | **2048 Classic** | Solo | Slide tiles in 4 directions; equal adjacent tiles merge. | **Single-merge invariant:** write pointer advances past merged tile so `[2,2,4]` becomes `[4,4]`, not `[8]`. |
| **7** | **Sudoku 9×9** | Solo | Fill $9 \times 9$ grid with `1–9` unique per row, col, $3 \times 3$ box. | Given clues locked against edits; $O(1)$ conflict highlight flags duplicates immediately. |
| **8** | **Speed Sudoku** | Solo | $4 \times 4$ / $6 \times 6$ grids under a strict countdown timer. | Timer expiration immediately transitions `phase = 'dnf'` and locks further board input. |
| **9** | **Tower of Hanoi** | Solo | Move 4 discs from Peg A to Peg C via Peg B. | **Monotonic Stack Guard:** `movingDisc > target.peek()` is rejected without incrementing move count. |
| **10** | **Maze Runner** | Solo | Navigate $9 \times 9$ DFS-generated maze from `(0,0)` to `(8,8)`. | DFS carver guarantees 100% reachability; BFS solver verifies `optimalSteps` on creation. |

---

## Part 3: Planned DSA Expansion Games (Games 11–14)

### 11. Hex Bridge *(1v1 — Disjoint Set Union)*
- **Rules:** $7 \times 7$ hex grid. Blue connects **Left ➔ Right**; Red connects **Top ➔ Bottom**.
- **Loophole Guards:**
  - *No Draws Possible:* Hex is mathematically guaranteed to have a winner (no tie-state deadlock).
  - *Swap Rule (Pie Rule) Option:* Optional turn-2 swap prevents first-player center advantage.
- **Execution Steps:** Implement `UnionFind` with path compression + 2 virtual border nodes (`LEFT/RIGHT` for P1, `TOP/BOTTOM` for P2).

### 12. Word Ladder *(Solo — Trie + BFS)*
- **Rules:** Transform start 4-letter word into target word by changing 1 letter per step.
- **Loophole Guards:**
  - *Unreachable Pair Guard:* Generate `(start, target)` by running BFS from `start` over the bundled dictionary and picking a word at distance `3–5` so every puzzle is guaranteed solvable.
  - *Duplicate Step Guard:* Reject repeating already visited words in the ladder.

### 13. Othello / Reversi *(1v1 — 8-Way Raycast + Mobility AI)*
- **Rules:** $8 \times 8$ grid; placing a disc must bracket and flip $\ge 1$ opponent disc in any of 8 directions.
- **Loophole Guards (Deep-Search Verified):**
  - *Mandatory Pass Rule:* If a player has 0 legal flanking moves, they **must** pass automatically; passing is forbidden if any legal move exists.
  - *Double-Pass End Game:* If **neither** player has a legal move (even with empty squares remaining), the game ends immediately and counts total discs.

### 14. Sort Attack / BST Rush *(Solo — Binary Search Tree)*
- **Rules:** Insert incoming numbered blocks into an ascending BST structure before the queue overflows.
- **Loophole Guards:** Reject duplicate keys or clamp generator to unique integers per wave; bound tree depth to prevent UI overflow.

---

## Part 4: Planned Non-DSA Arcade, Board & Puzzle Games (30 Games)

### A. 1v1 Rivalry Games (15 Games)
1. **Dots & Boxes:** $5 \times 5$ dots; closing a box claims it and grants an extra turn.
   - *Loophole Guard:* Closing **two** boxes with one line awards +2 points and **one** extra turn (not two stacked turns).
2. **Rock Paper Scissors (Best-of-5):** Simultaneous or bot-hidden choice.
   - *Loophole Guard:* In Local Pass & Play, use a hidden "Ready Handover" screen before revealing choices so P2 cannot peek at P1's pick.
3. **Battleship Mini (6×6):** Hidden ship placement; sink all rival ships.
   - *Loophole Guard:* Validate ship placement for zero overlap and strict grid bounds; reject firing at already-targeted coordinates.
4. **Checkers (Draughts):** $8 \times 8$ diagonal captures + King promotion.
   - *Loophole Guard:* Enforce **mandatory jump** when a capture is available, and handle **multi-jump chains** in a single turn.
5. **Pong / Air Hockey:** Real-time `requestAnimationFrame` paddle duel.
   - *Loophole Guard:* Clamp delta-time (`dt <= 50ms`) so tab-switching doesn't teleport the ball through paddles.
6. **Mancala (Kalah):** 6 pits + 1 store per player, 4 seeds/pit.
   - *Loophole Guards (Verified):* Skip opponent's store while sowing; last seed in own store = extra turn; last seed in **own empty pit** captures only if **opposite pit has $>0$ seeds**; when one side's 6 pits empty, opponent **sweeps all remaining seeds on their side into their own store**.
7. **Gomoku (5-in-a-Row):** $15 \times 15$ board; exact 5-in-a-row wins.
   - *Loophole Guard:* Handle full-board draw cleanly; raycast check stops at board edges.
8. **Snakes & Ladders:** Seeded $10 \times 10$ race.
   - *Loophole Guard:* Exact roll to reach `100` (bounce back or stay on overshoot); prevent infinite snake-ladder loops during board generation.
9. **Ludo Mini (2-Token Sprint):** Simplified 2-token track race.
   - *Loophole Guard:* Safe star squares block captures; rolling `6` grants extra roll, capped at 3 consecutive sixes (forfeit turn on 3rd).
10. **Ultimate Tic-Tac-Toe:** 9 mini $3 \times 3$ boards.
    - *Loophole Guard (Verified):* **Free Move Rule** — if sent to a mini-board that is already **won or full**, the player may play in **any** active open mini-board.
11. **Chomp (Poison Chocolate):** $5 \times 7$ grid; bottom-left cell is poison.
    - *Loophole Guard:* Eating `(r, c)` removes all cells `(r' <= r, c' >= c)` atomically; eating poison `(rows-1, 0)` immediately awards victory to the opponent.
12. **SOS Grid Duel:** $6 \times 6$ grid placing `S` or `O`.
    - *Loophole Guard:* Count **all** newly formed `S-O-S` triplets from a single placement (horizontal, vertical, diagonal) and prevent re-scoring old triplets.
13. **Quoridor Mini (7×7):** Reach opposite edge first; place walls to slow rival.
    - *Loophole Guard:* Run **BFS reachability check** before accepting any wall placement—reject any wall that completely seals off either player from their goal row!
14. **Math Blitz 1v1:** 10-question arithmetic race.
    - *Loophole Guard:* Use integer division only for `/` problems so there are zero floating-point rounding mismatches.
15. **Tank Turn Artillery:** Turn-based projectile angle/power duel.
    - *Loophole Guard:* Clamp angle (`0–180°`) and power (`10–100%`), and cap simulation steps to avoid infinite off-screen projectile loops.

### B. Solo Arcade, Reflex & Puzzle Games (15 Games)
16. **Wordle Clone (5-Letter):** Guess hidden word in 6 tries.
    - *Loophole Guard (Verified):* Use **Two-Pass Evaluation** (Pass 1 marks exact Greens and consumes target letter counts; Pass 2 marks Yellows only up to remaining unused counts, else Gray) so duplicate guess letters never miscolor.
17. **Hangman / Word Rescue:** Category-based letter guessing.
    - *Loophole Guard:* Normalize uppercase, ignore repeated letter clicks without penalizing lives.
18. **Typing Speed Blitz (60s WPM):** Type queued words accurately.
    - *Loophole Guard:* Compute WPM strictly from correctly completed characters `/ 5 / minutesElapsed`; ignore modifier keys (`Shift`, `Ctrl`).
19. **Flappy Neon:** Tap/spacebar gravity obstacle runner.
    - *Loophole Guard:* Use fixed-timestep physics + forgiving circular hitbox so pipe corners don't cause unfair deaths.
20. **Brick Breaker (Breakout):** Paddle + ball + brick grid.
    - *Loophole Guard:* Prevent horizontal-only ball loops by adding minimum vertical velocity when bouncing near flat angles.
21. **Space Invaders Mini:** Wave shooter with shields/lasers.
    - *Loophole Guard:* Cap active player bullets on screen (`max 2`) and reverse alien fleet cleanly at wall boundaries.
22. **Nonogram (Picross 5×5 / 10×10):** Row/column run-length clues.
    - *Loophole Guard:* Validate win by comparing **current row/column run-length clues** against target clues (rather than exact cell-by-cell match) in case a puzzle has symmetric valid solutions!
23. **Color Flood (Flood-It):** $10 \times 10$ color board; unify in $\le 22$ moves.
    - *Loophole Guard:* Clicking the **already active** top-left color must be a no-op (do not waste a move!).
24. **Number Guessing Hot/Cold:** Guess `1–100` in minimum tries.
    - *Loophole Guard:* Reject out-of-range/non-integer inputs and track already-guessed numbers without penalty.
25. **24-Game Card Solver:** Combine 4 cards with `+ - × ÷` to equal `24`.
    - *Loophole Guard:* Pre-verify every dealt 4-card hand has a valid solution using an expression solver (`|val - 24| < 1e-6` for division) before dealing it!
26. **Simon Says:** Repeating audio-visual pad sequence.
    - *Loophole Guard:* Lock pad input during computer playback so early clicks don't corrupt sequence index.
27. **Reaction Time / Aim Trainer:** 30s target clicker + reflex test.
    - *Loophole Guard:* Clicking **before** the green reflex signal triggers a `"Too Early! False Start"` reset instead of `0ms`.
28. **Whack-a-Mole Arcade:** 45s timed grid pop-up.
    - *Loophole Guard:* Debounce each mole hole (`hit = true`) so double-clicking one mole cannot score twice.
29. **Lights Out (5×5):** Toggle self + 4 neighbors until all off.
    - *Loophole Guard:* Generate starting boards by applying **random valid toggles backwards from an all-off board**, guaranteeing 100% solvability!
30. **Sliding 15-Puzzle:** $4 \times 4$ numbered tile slide.
    - *Loophole Guard (Verified):* Enforce **Permutation Inversion Parity** (`(inversions + blankRowFromBottom)` odd/even rule for $N=4$) so 0% of generated boards are unsolvable!

---

### Recommended Next Execution Batch
If you want to start implementing right now, the highest-impact next 4 games to build are:
1. **Ultimate Tic-Tac-Toe** (1v1 Strategy)
2. **Wordle Clone** (Solo Puzzle with Two-Pass Duplicate Coloring)
3. **15-Puzzle** (Solo Puzzle with Inversion Parity Solvability)
4. **Othello / Reversi** (1v1 Classic Board)
