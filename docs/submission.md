# Hamlet: Devpost submission draft

> Fill in the link marked TODO once the video is up. Replace the preview screenshots in `docs/screenshots/` with real ones from Reddit if you can. The current ones come from the local preview, which uses made-up community scores.

**Project name:** Hamlet

**Elevator pitch (200 characters max):**
Build a tiny village every day. Same plot, same 15 tiles, same twist rule for everyone. No undo. Two minutes. Then see how your town stacks up against the whole community.

**Links**
- App listing: https://developers.reddit.com/apps/hamlet-daily
- Test subreddit (public, under 200 members): https://www.reddit.com/r/MakeHamlet
- Demo post: https://www.reddit.com/r/MakeHamlet/comments/1ybpbya/hamlet_4_fishing_day/ (old daily posts stay playable; the newest one is always pinned in the subreddit)
- Video (optional, under 1 minute, filmed on the device it runs on, **public** on YouTube or Vimeo): TODO

---

## Inspiration

We wanted a daily game with the "one more go tomorrow" pull of Wordle, but with more creative choice than guessing a word. City-builders are fun because every town looks different. A daily puzzle is fun because everyone faces the same challenge. Hamlet is both, sized for a two-minute break.

## What it does

Each day, a new Hamlet post appears in the subreddit. Everyone gets the same 5×5 plot, the same rocks and pond, and the same 15 tiles in the same order.

- **Place one tile at a time.** You see the current tile and the next two.
- **Preview before you commit.** Tap a square and floating numbers show how many points every affected tile would gain or lose. Tap again to build. There's no undo.
- **Six tiles, one line each.** Cottages love Trees and hate Mills, Mills need Fields, Wells serve Cottages, and Markets want variety.
- **A rule of the day** changes the best strategy, such as "Market Day: Markets score double" or "Lantern Night: +5 for each filled row".
- **Rules one tap away.** A **?** beside the title opens a short sheet with every tile's points, today's rule and the medal targets, without leaving the game.
- **The Mayor.** Each day's puzzle is solved in advance by a beam search, and your medal (Bronze, Silver, Gold, or "Out-built the Mayor!") depends on how close you get. There's a real goal even if you're the first person to play.

After building, you get one results card: your score and medal, the percentile of villagers you out-built, a chart of everyone's scores, your streak, and a countdown to tomorrow's plot. From there you can:

- post a Wordle-style emoji grid of your town to the comments,
- browse the day's top towns and the Mayor's town,
- keep playing in Free build on a random plot,
- or join the subreddit so tomorrow's plot shows up in your feed.

## Why it's Reddit-y

- **Built around the community, not about Reddit.** Every result is compared with the people who played the same plot today, and the top towns invite comparison and discussion.
- **The comment thread becomes a gallery.** "Share my town" posts a readable emoji grid of your village, so the daily post fills with towns to compare and argue about.
- **Native daily rhythm.** A scheduled job creates a new post every day at 00:00 UTC. Old posts stay playable, and their feed preview points to today's hamlet.
- **Open to everyone.** Logged-out visitors can play a practice run. If they log in afterwards, their finished town is saved to their streak (unranked, to keep the leaderboard fair).

## How we built it

- **Devvit Web** with React 19, Tailwind 4 and Vite on the client, and Hono with Devvit Redis on the server.
- **One shared game engine** in TypeScript: board, scoring, the deterministic daily generator, the Mayor's beam search and medals. The client uses it for instant previews, and the server uses it to re-score every town, so scores can't be faked.
- **Fair play:**
  - Each move is saved as it happens, so you can resume but not restart.
  - The server only ever reveals the next three tiles.
  - Each account gets one scored run per day.
- **Daily content is generated, not hand-written.** The plot, tile order and rule are all generated from the day number, so the game never runs out of puzzles.
- **Balance by simulation.** A script plays 90 generated days with a naive bot and the Mayor. Automated tests check that scores fall in a good range, that skill matters (the Mayor beats the naive bot by 39%), and that no tile or rule dominates.
- **Custom art.** Every tile is a custom SVG, drawn in code, in a warm "storybook diorama" style, with bundled fonts, full light and dark mode, and reduced-motion support.
- **Fits without scrolling.** On phones the game is one column; on wide screens, like Reddit's expanded view on a laptop, the board sits beside the tray and results. Tapping a tile shows its details over the tray instead of pushing the page down.
- 181 automated tests, plus a local browser preview with a mock server for fast iteration on the UI.

## Challenges

- Making a placement game readable at a glance. The ghost preview with floating +/− numbers on every affected tile was the breakthrough: the rules teach themselves.
- Keeping the Mayor fast enough to solve each day's puzzle on the server. We rescore only the cells a placement can affect.
- Following Reddit's inline rules: the feed preview had to fit its space, never trap scrolling, and stay light.

## What's next

- Streak flair for regular players.
- Push-notification reminders before a streak breaks.
- Community-suggested rules of the day.
- A weekly "Grand Plot" on a bigger board.

## Built with

TypeScript · React · Tailwind CSS · Vite · Hono · Devvit Web · Redis · Vitest · Playwright
