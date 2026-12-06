# Hamlet

<p align="center"><img src="https://raw.githubusercontent.com/mohitagarwal24/Hamlet/main/docs/community/subreddit-banner.png" alt="Hamlet: a new tiny village every day" width="100%"></p>

**A daily village puzzle for Reddit.** Every day, everyone gets the same small 5×5 plot and the same 15 tiles in the same order. Build your hamlet one tile at a time, then see how your town compares with the community's.

A run takes about two minutes. You can't undo a placement, so think before you build.

**▶ Play it:** [r/MakeHamlet](https://www.reddit.com/r/MakeHamlet) (today's plot is the pinned post) · **Video:** [Hamlet on YouTube](https://www.youtube.com/watch?v=GDRukxSFPT0) · **Devpost:** [devpost.com/software/hamlet](https://devpost.com/software/hamlet) · **App:** [developers.reddit.com/apps/hamlet-daily](https://developers.reddit.com/apps/hamlet-daily)

<p align="center"><a href="https://www.youtube.com/watch?v=GDRukxSFPT0"><img src="https://img.youtube.com/vi/GDRukxSFPT0/maxresdefault.jpg" alt="Watch the Hamlet video on YouTube" width="560"></a><br><sub>▶ Watch Hamlet being played on a phone (YouTube)</sub></p>

## Screenshots

<table>
  <tr>
    <td align="center" width="25%"><img src="https://raw.githubusercontent.com/mohitagarwal24/Hamlet/main/docs/images/feed-post.jpg" alt="The daily Hamlet post in the Reddit feed, with a Build today's hamlet button" width="200"><br><sub>The daily post in your feed</sub></td>
    <td align="center" width="25%"><img src="https://raw.githubusercontent.com/mohitagarwal24/Hamlet/main/docs/images/placing.jpg" alt="Placing a Cottage: a ghost tile shows +4 before you build" width="200"><br><sub>Tap a square to preview the points</sub></td>
    <td align="center" width="25%"><img src="https://raw.githubusercontent.com/mohitagarwal24/Hamlet/main/docs/images/results.jpg" alt="Results card: 48 points, Silver medal, today's score chart and a Share my town button" width="200"><br><sub>Your medal and today's scores</sub></td>
    <td align="center" width="25%"><img src="https://raw.githubusercontent.com/mohitagarwal24/Hamlet/main/docs/images/comments.jpg" alt="Players' towns shared as emoji grids under the pinned comment" width="200"><br><sub>Shared towns fill the comments</sub></td>
  </tr>
</table>

<p align="center"><img src="https://raw.githubusercontent.com/mohitagarwal24/Hamlet/main/docs/images/desktop.png" alt="Hamlet on a laptop: the board beside the results card" width="100%"><br><sub>On a laptop, the board sits beside the tray and results, so nothing scrolls.</sub></p>

## How to play

1. **Open today's Hamlet post** and tap **Build today's hamlet**.
2. **Look at your next tile.** The tray shows the tile you place now, the next two tiles, and what the current tile scores.
3. **Tap a square to preview.** A ghost tile appears, and every tile whose score would change shows its gain or loss (+2, −2).
4. **Tap the same square again, or press Build, to place it.** There is no undo.
5. After 15 tiles, see your score, your medal and how you did against everyone who played today.

Tap **?** beside the score at any time for a short rules sheet: every tile's points, today's rule and the medal targets. The speaker under the Hamlet title has separate switches for sound effects and music (both on by default, remembered on your device).

"Next to" always means sharing an edge (up, down, left or right). Diagonals never count. **Rocks** and the **Pond** are already on the plot; you can't build on them.

### Tiles

| Tile | Scores |
|---|---|
| **Cottage** | +2 for each Tree next to it. −2 for each Mill next to it. |
| **Tree** | +1 for each Tree next to it. |
| **Field** | +3 if next to a Mill. |
| **Mill** | +2 for each Field next to it. |
| **Well** | +2 for each Cottage next to it. |
| **Market** | +2 for each different kind of tile next to it. |

Each tile's score is recalculated whenever its neighbours change, so a placement can raise or lower tiles that are already on the board.

### Rule of the day

Each day brings one twist that changes the best strategy:

- **Market Day:** Markets score double.
- **Spring Bloom:** Trees +1 for each Cottage next to them.
- **Harvest:** Every Field +2.
- **Drought:** Wells score double.
- **Quiet Hours:** Mills don't bother Cottages.
- **Fishing Day:** Cottages next to the Pond +3.
- **Close-knit:** Cottages +1 for each Cottage next to them.
- **Old Forest:** Trees with no Cottage next to them +2.
- **Lantern Night:** +5 for each completely filled row.
- **Crossroads:** The centre tile scores double.
- **Woodcutters:** Mills +1 for each Tree next to them.
- **Pilgrims:** Markets next to a Well +4.

### Medals and the Mayor

When each day's puzzle is made, the game plays it in advance to find a very strong town: **the Mayor's town**. Your medal depends on how close you get to the Mayor's score:

| Medal | Share of the Mayor's score |
|---|---|
| Bronze | 50% |
| Silver | 70% |
| Gold | 85% |
| Out-built the Mayor! | 100% or more |

This means every day has a real target, even if you're the first person to play.

## Community features

- **One shared puzzle a day.** A new Hamlet post appears automatically every day at 00:00 UTC.
- **Results compared with everyone who played today:** your percentile, a chart of all scores, and your rank.
- **Top towns:** look at the three best towns of the day and the Mayor's town, above the day's leaderboard. Tied scores share a rank, your row is highlighted, and **See all players** loads everyone.
- **Your medal in the feed:** once you've played, the day's post in your feed shows your medal and score.
- **Share my town:** one tap on the results card posts a Wordle-style emoji grid of your town from your account, as a reply under the app's pinned "Share your hamlet here" comment. The caption under the button says which account it posts as, and nothing is posted unless you tap it (Devvit's rules don't allow posting automatically). Once you've shared, the button stays greyed out.
- **Streaks:** play on consecutive days to build one.
- **Join the subreddit:** a separate **Join** button on the results card subscribes you to the subreddit, only when you tap it. Until Reddit approves the app, it opens the subreddit instead so you can tap Join there. After that, the button shows a greyed-out **Joined**. (Reddit doesn't tell apps who is already a member, so someone who joined another way sees **Join** until they tap it.)
- **Logged-out players can play** a practice run. If they log in after finishing, their town is saved and counts for their streak, but it isn't ranked (they could see the whole tile sequence).
- **Sound and music:** made in code (no audio files). Building plays a soft wooden tap that rises with the points a tile gains (a low pair for a loss), and the finished town gets a bell chime that grows with your medal. A slow, gentle tune plays underneath, never quite the same twice. The music starts as the game opens, or on your first tap where the browser or app needs one.
- **Free build:** unscored building on a random plot. Open it before your first tile of the day ("Try Free build first") or after you finish the daily.

## For moderators

1. Install Hamlet on your subreddit from its app page.
2. Installing creates today's post. After that, a new post appears every day at 00:00 UTC. Each one is pinned to the top of the subreddit and gets a pinned "Share your hamlet here" comment, where players' score replies go.
3. To make another post for today, for example after deleting one, use the subreddit menu (⋯) and choose **New Hamlet post**.
4. Hamlet uses the first pin slot for the daily post. Keep your own "How to play" or rules post in the second slot.
5. Each daily post gets a moderator-only **Daily** post flair. If your subreddit doesn't have one, Hamlet creates it.

Hamlet has no settings to configure and uses no outside services.

## Data and privacy

- For each player, Hamlet stores their Reddit user id and username, their placements and score for each day, their streak, whether they shared their town, and whether they joined the subreddit from the game.
- Player data expires automatically 30 days after it was last updated. Each day's leaderboard expires 30 days after that day.
- When a Hamlet post is deleted, everything Hamlet stored about that post is removed.
- Hamlet only comments from a player's account when they tap **Share my town in the comments** (the caption under the button names the account), and only subscribes them when they tap **Join**.

## Fair play

- Each account gets one scored run per day.
- Every placement is saved on the server as it happens. Leaving and coming back resumes your town, and restarting isn't possible.
- For logged-in players, the server only ever reveals the current tile and the next two.
- Logged-out practice results never show the Mayor's town or other players' towns.
- The server re-scores every finished town itself, so the leaderboard can't be faked.

---

## For developers

Built on [Devvit Web](https://developers.reddit.com/docs) from Reddit's React template: React 19, Tailwind 4, Vite and a Hono server, with storage in Devvit Redis.

```
src/shared/game/   game engine, used by the client, the server and the simulation:
                   board, scoring, daily generator, Mayor beam search, medals, share text
src/server/core/   runs, streaks, leaderboard, daily posts (behind a small Store interface)
src/server/routes/ /api/* endpoints, scheduler (daily post), moderator menu, install trigger
src/client/        splash.html (inline feed preview) and game.html (full-screen game)
scripts/           balance simulation, artwork export and Playwright screenshot helper
docs/              README banner and screenshots
```

### Commands

| Command | What it does |
|---|---|
| `npm run test:unit` | All unit tests (Vitest), including the balance acceptance test |
| `npx tsx scripts/simulate.ts 1 90` | Score spreads, tile shares and rule balance over 90 days |
| `npm run preview:local` | Runs the game in a normal browser with a mock server and fake community scores, at `http://localhost:5173/game.html` and `/splash.html` |
| `npm run test:types && npm run lint` | Type check and lint |
| `npm run login` | Log in to Devvit (once) |
| `npm run deploy` | Type check, lint and `devvit upload` |
| `npm run dev` | `devvit playtest` on your test subreddit |
| `FFMPEG=/path/to/ffmpeg node scripts/brand-assets.mjs docs/community` | Exports the subreddit and app-catalog artwork and the catalog video (run `npm run preview:local` first; needs an ffmpeg with libx264) |

The subreddit and app-catalog artwork (banners, icons, catalog image and a 12-second clip) is drawn in code in `src/client/dev/brand.tsx` and `reel.tsx`. The command above exports it to `docs/community/`; only the banner is kept in the repo.

`preview:local` accepts these query parameters:
- `?reset=1` starts a fresh run.
- `?finished=1` shows a finished town.
- `?loggedOut=1` plays logged out.
- `?old=1` shows the feed preview for an old post.

### Tuning

Every number in the game is in `src/shared/game/balance.ts`. The simulation test in `scripts/simulate.test.ts` checks these targets over 90 days:

- A naive player averages 35–60 points.
- The Mayor scores at least 25% more than a naive player.
- A naive player usually lands bronze or silver.
- No single tile kind provides more than 40% of the Mayor's points.
- No rule of the day moves the Mayor's average by more than 25%.
