# Hamlet — Design

*Daily tile-placement town-builder for Reddit (Devvit Web). Entry for Reddit's Game of the Day hackathon.*
*Written 2026-11-30. Submission deadline: 2026-12-08, 9:00 pm EST.*

## 1. Intent

Each day, everyone on Reddit builds a tiny village on the same 5×5 plot with the same 15 tiles, which arrive in the same order. You place each tile as it arrives. Tiles score points based on what's next to them, and there is no undo. A run takes about 2 minutes. Afterwards you see how your town compares with the community's and can look at the best towns of the day.

The goal is a game people come back to every day, the way they do with Wordle, and that wins the hackathon. Judging weighs four criteria equally:
- **Delightful UX:** easy and fun to discover.
- **Polish:** close to launch quality.
- **Reddit-y:** built around community, not about Reddit.
- **Daily Content:** fresh recurring challenges.

Judges play the demo post in a small test subreddit. They may play for only 30 seconds, and the subreddit may have very few players.

## 2. Goals, non-goals, anti-goals

**Goals**
- A first-time player understands the game within one tile placement, without reading instructions.
- Every day feels different, with no hand-written content needed.
- The game is satisfying with zero other players and gets better with more.
- It looks distinct and handcrafted, ready to launch by Dec 8.

**Non-goals (for the hackathon)**
- Monetization or payments.
- Real-time multiplayer.
- More than one scored puzzle per day.
- Localization.
- Sound. This is a stretch goal only.
- A custom desktop layout. A responsive layout is enough.

**Anti-goals: these count as failure even if everything works**
- A generic or AI-looking UI: emoji used as game art, a default Tailwind look, cluttered controls.
- A wall-of-text tutorial.
- A game that feels empty or broken when only 3 people have played.
- Any way to get a better official score by restarting, peeking or replaying.
- A feed preview that traps scrolling. Reddit rejects these.
- Gating any feature behind commenting or subscribing. This is against Reddit's rules.

## 3. Constraints (verified against Devvit 0.15.6 docs and types)

- **Platform:** Devvit Web, using Reddit's official React template: React 19, Tailwind 4, Vite, and a Hono server.
  - Code layout: `src/client`, `src/server`, `src/shared`.
  - Config lives in `devvit.json`.
- **Two screens, each with its own HTML entry point:**
  - **Feed preview:** shown inline in the Reddit feed. It must stay light and must not block scrolling: no `preventDefault` on wheel or touch events, no `touch-action: none`, and all important content within the visible inline area.
  - **Game screen:** opens full-screen via `requestExpandedMode(event, 'game')`.
- **Server:** has `redis`, `reddit` and `context` from `@devvit/web/server`.
  - Redis supports strings, hashes (`hSet`, `hIncrBy`, `hGetAll`) and sorted sets (`zAdd`, `zRange`, `zRank`, `zCard`, `zScore`), plus `expire`.
- **Daily posts:** the scheduler runs cron tasks defined in `devvit.json` under `scheduler.tasks`. Each task maps to an `/internal/...` endpoint.
  - Posts are created with `reddit.submitCustomPost({ title, entry? })`.
- **Comments as the player:** `reddit.submitComment({ id, text, runAs: 'USER' })`. It requires `permissions.reddit.asUser: ["SUBMIT_COMMENT"]` in `devvit.json` and an explicit button press.
  - Until Reddit approves the app, these comments post from the app account unless the app owner is the one acting. The hackathon app won't be approved during judging, so comment text must name the player itself, e.g. "u/name's hamlet".
- **Logged-out players:**
  - They must be able to play.
  - `context.userId` is missing when logged out.
  - `showLoginPrompt` reloads the page, so unsaved game state is lost.
- **Submission:**
  - Upload the app but do not publish it.
  - Make the demo post in a public subreddit with fewer than 200 members.
  - Include a `README.md` that explains how to play.
- **Logins:** `devvit login` and choosing an app name need the developer's Reddit account. Only the user can do these steps.

## 4. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **React with SVG tiles and CSS/Web Animations** (chosen) | Fits the official template exactly. A 25-cell grid doesn't need a game engine. Gives crisp, accessible, responsive UI with the least risk. | **Chosen.** The user handed over the technical choices. |
| Phaser canvas game | Better for physics or sprites, which we don't need. Harder to make accessible and responsive, and adds a larger bundle and a second rendering model. | Rejected |
| Plain DOM, no framework | Smallest bundle, but slower to build the screens and state management by hand. | Rejected |

**Tile visibility:** players see the current tile plus the next 2. The user chose this (option A) over showing all 15 upfront or picking 1 of 2 each turn.

## 5. Game rules

### Board
- A 5×5 grid.
- Each day, 0–3 cells are pre-filled with **terrain**, either Rocks or a Pond.
  - Nothing can be built on terrain.
  - Terrain never scores by default, but a rule of the day may refer to it.
- **"Next to"** always means sharing an edge (up, down, left, right). Diagonals never count.

### Tiles: one line each, always shown under the current tile

| Tile | Rule |
|---|---|
| **Cottage** | +2 for each Tree next to it. −2 for each Mill next to it. |
| **Tree** | +1 for each Tree next to it. |
| **Field** | +3 if next to at least one Mill. |
| **Mill** | +2 for each Field next to it. |
| **Well** | +2 for each Cottage next to it. |
| **Market** | +2 for each *different kind* of tile next to it (terrain doesn't count). |

- The score is recomputed from the whole board after every placement. A tile's points can therefore change when its neighbours change.
- These numbers are a **starting point**. The builder tunes them using the simulation in §5.5. The target is a typical score of 35–60, with real skill separating players.

### Daily content: generated, never hand-written

Puzzle generation is fully deterministic from the day number. A day's puzzle consists of:
- **Tile sequence:** 15 tiles drawn from weighted counts, with guardrails:
  - Cottage 4–6, Tree 3–5, Field 1–3, Mill 0–2, Well 1–2, Market 1–2.
  - If Fields appear, at least one Mill appears too, and the reverse.
- **Terrain:** 0–3 cells, never sealing off a region.
- **Rule of the day:** one modifier from a list. Launch with about 12, shown as a named chip:
  - *Market Day:* Markets score double.
  - *Spring Bloom:* Trees +1 for each Cottage next to them.
  - *Harvest:* Fields +2.
  - *Drought:* Wells score double.
  - *Quiet Hours:* Mills don't bother Cottages.
  - *Fishing Day:* Cottages next to the Pond +3. Only on days with a Pond.
  - *Close-knit:* Cottages +1 for each Cottage next to them.
  - *Old Forest:* Trees with no Cottage next to them +2.
  - *Lantern Night:* +5 for each completely filled row.
  - *Crossroads:* the centre tile scores double.
  - *Woodcutters:* Mills +1 for each Tree next to them.
  - *Pilgrims:* Markets next to a Well +4.

### Fair play
- Each logged-in user gets **one scored run per day**.
- The server stores every placement as it happens:
  - Leaving and coming back resumes the run.
  - Restarting is impossible.
- The server only ever reveals the current tile and the next 2.
- The server replays all placements to compute the official score. The score the client shows is a preview only.

### Score targets: the "Mayor"
- When a day's puzzle is generated, the server runs a **beam search** over the full known sequence to get a strong score: "the Mayor's town".
- Medals are measured against the Mayor:
  - Bronze at 50% of the Mayor's score.
  - Silver at 70%.
  - Gold at 85%.
  - **"Out-built the Mayor"** at 100% or more.
- The builder tunes these thresholds.
- This gives every player a meaningful goal even when nobody else has played.

### 5.5 Balance tooling
Build a simulation script that does three things over 60 or more generated days:
- Runs the Mayor and a simple greedy bot.
- Reports the spread of scores.
- Flags days or rules where one tile type dominates.

The builder uses it to tune the rule numbers, the tile counts and the medal thresholds. Unit tests lock in scoring and determinism.

## 6. Screens and flow

### Feed preview (inline in the feed)
```
 ┌───────────────────────────────┐
 │  HAMLET            Day 12 · Thu│
 │  ┌─────────┐   ☀ Market Day    │
 │  │ mini 5×5│   Markets ×2      │
 │  │ terrain │                   │
 │  └─────────┘   41 villagers    │
 │                built today     │
 │  [  Build today's hamlet  ]    │
 │  🔥 4-day streak               │
 └───────────────────────────────┘
```
- **After you've played,** the button reads "Your town: 52 · Silver — See results".
- **Taps only.** No gestures, no scrolling, and everything fits in the visible area.

### Game screen (full screen; designed for mobile portrait first, responsive up to desktop)
```
  Day 12   ☀ Market Day ⓘ        Score 24
 ┌──┬──┬──┬──┬──┐
 │🏠│🌲│  │  │▓▓│   ▓▓ = rock
 ├──┼──┼──┼──┼──┤
 │🏠│+2│  │  │  │   ← tapped: ghost Cottage,
 ...                   floating +2/−2 on affected tiles
 ┌────────────────────────────────┐
 │ NOW: [Cottage]  next: Tree, Well│
 │ +2 per Tree next to it,         │
 │ −2 per Mill next to it   7 left │
 └────────────────────────────────┘
```
(The emoji here are placeholders for this sketch only. The real game draws every tile as custom SVG.)

- **Placing a tile:**
  - Tapping an empty cell shows a **ghost preview**. Every tile whose score would change shows a floating +N or −N, and the total change appears next to the score.
  - Tapping the same cell again **builds** the tile. Tapping another cell moves the ghost there instead.
  - A small "Build" button also confirms, for players who don't expect the double tap.
- **Building** plays a quick drop-and-settle animation. The points float into the score, and the tile queue slides forward.
- **Rules:** tapping any tile on the board or in the queue shows its rule. Tapping the rule chip explains the rule of the day.
- **Game end:** after the 15th tile, the board settles and the results sheet slides up.

### First-time guidance (contextual, no instructions screen)
- On a player's first game, three coach marks appear in turn:
  1. "This is your next tile."
  2. "Tap a square to preview points."
  3. "Tap again to build."
- Each coach mark disappears after the player does that action.
- The current tile's rule is always visible under it.

### Results (one sheet, one clear next step)
- Big score, medal, and "The Mayor built 68".
- "You beat X% of villagers today", with a small histogram of everyone's scores that marks yours.
- Streak: current and best.
- **Primary button:** "Post my town". This posts a comment on the day's post after an explicit tap, using the comment format below.
- **Secondary buttons:** "Top towns" (the 3 best towns of the day drawn as mini-grids with usernames, plus the Mayor's town) and "Leaderboard" (top 10 plus your rank).
- A countdown: "Next hamlet in 07:12:44".
- **"Free build"** (P1): an unscored practice run on a random seed, so players can keep going.

### Comment format (shared as text)
```
u/name's hamlet · Day 12 · 52 pts 🥈
🏠🌲🏠⬜🪨
🌲🏠🌲⬜⬜
🏪💧🏠🌾⚙️
...
Rule: Market Day
```
Emoji are fine here: comments are plain text, and this is the familiar Wordle-style share.

### Logged-out players
- They play the same day's puzzle, with the server sending the full sequence. Their score isn't recorded.
- The results screen says "Log in to save your score and streak" and triggers `showLoginPrompt`.
- **P1:** finished placements are saved in `localStorage` before the login reload and submitted afterwards.

## 7. Daily cycle and posts

- **Day number:** day 1 is the launch date, configured as a constant. Days roll over at 00:00 UTC.
- **Each post belongs to one day.** A post maps to a day number.
  - Old posts stay playable and record scores on that day's leaderboard.
  - Only playing **the current day** extends your streak.
- **Post creation:**
  - **Cron task** at `0 0 * * *` (UTC) creates `Hamlet #N — <Rule name>`.
  - **Mod menu item** "New Hamlet post" creates the post for today, for testing and demos.
  - **`onAppInstall`** creates today's post.
- The puzzle and the Mayor's score are generated when the post is created and cached in Redis. Generation is deterministic, so regenerating gives the same result.

## 8. Server API and data

### Public endpoints
| Endpoint | Returns / does |
|---|---|
| `GET /api/state` | Day, terrain, rule, the tiles revealed so far plus the next 2, your placements, current score, finished?, streak, and logged-in?. Includes the full sequence for logged-out players. |
| `POST /api/place { cell }` | Checks the cell is empty and not terrain, and that the run isn't finished. Appends the placement, recomputes the score and returns the new state. On the last tile, it finalizes the run and returns the results. |
| `GET /api/results` | Your score, medal, the Mayor's score, the histogram, your percentile, the top 10, the top 3 towns, and your streak. |
| `POST /api/share` | Posts the comment as the user (explicit tap only). Limited to one per user per day. |

### Internal endpoints
- `/internal/scheduler/daily-post`
- `/internal/menu/post-create`
- `/internal/triggers/on-app-install`

### Redis keys
| Key | Holds |
|---|---|
| `day:{n}:puzzle` | Puzzle JSON plus the Mayor's score and town |
| `post:{postId}:day` | Day number n |
| `day:{n}:run:{userId}` | JSON `{ placements: number[], finished, score, username }` |
| `day:{n}:scores` | Sorted set: userId → score |
| `day:{n}:hist` | Hash: score bucket → count |
| `user:{userId}:stats` | Hash: `streak`, `bestStreak`, `lastDay`, `played`, `golds` |

## 9. Visual identity (the builder's call, to be shown to the user early)

- **Style:** a warm "storybook diorama".
  - A meadow-green board on a parchment background.
  - Chunky, rounded tiles drawn as inline SVG, with a soft shadow and bevel.
  - One display font for the title and numbers, bundled with the app (no external requests).
  - A restrained palette with accessible contrast, and its own background in both Reddit light and dark mode.
- **Motion:** short and springy.
  - Tile drop, floating points, a shimmer when a medal is revealed.
  - Respect `prefers-reduced-motion`.
- **Accessibility:** tile types are told apart by shape and icon, not colour alone. Tap targets are at least 44 px.

## 10. Scope and order (P0 must ship; P1 if time allows; P2 stretch)

**P0**
- Shared engine: rules, scoring, generator, Mayor beam search, tests.
- Game screen with ghost preview and the build interaction.
- Server state, placement and validation, and resume.
- Results: medal, histogram, percentile, streak.
- Feed preview.
- Daily cron post, menu item and install trigger.
- Coach marks.
- SVG art and animation pass.
- README.
- Demo subreddit and post.

**P1**
- "Post my town" comment.
- Top towns and leaderboard.
- Saving logged-out progress across login.
- Free build mode.

**P2**
- User flair for streaks or medals.
- Push notification streak reminders (experimental API).
- Sound.
- Community-suggested rules of the day.

**Rough timeline**
| Dates | Work |
|---|---|
| Nov 30–Dec 1 | Engine and balance simulation |
| Dec 2–3 | Game screen and server |
| Dec 4 | Results, daily posts, feed preview |
| Dec 5 | Art and motion |
| Dec 6 | P1 |
| Dec 7 | Mobile playtests, README, demo post, video |
| Dec 8 | Buffer, then submit |

## 11. Left to the builder

- Exact rule numbers, tile-count weights and medal thresholds, tuned with the simulation.
- The beam width.
- The final list of rules of the day beyond the 12 above.
- Copy, the font choice and exact colours.
- The Redis bucket size for the histogram.
- The app slug on developers.reddit.com, which must be unique. "Hamlet" stays the display name.
- How to structure client state.
