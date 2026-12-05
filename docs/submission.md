# Hamlet: Devpost submission

Paste-ready text for each field of the Devpost form, in the order the form asks for them. The text in quote blocks and under "About the project" is written for the judges. Everything else is instructions for you.

**Project page:** https://devpost.com/software/hamlet

**Deadline: Tue Dec 8, 6:00 pm PT (Wed Dec 9, 7:30 am IST).** Press **Submit** as soon as the required fields are filled in. A saved draft doesn't count, and you can keep editing a submitted project until the deadline.

---

## 1. Project overview

**Project name:** Hamlet

**Elevator pitch** (171 of 200 characters):

> Build a tiny village every day. Same plot, same 15 tiles, same twist rule for everyone. No undo. Two minutes. Then see how your town stacks up against the whole community.

**Thumbnail** (3:2, under 5 MB): `docs/community/catalog-fallback.png` (1500×1000).

## 2. Project details

### About the project

Copy everything between the two ✂ lines (Devpost accepts Markdown).

✂ ---- start copying ----

## Inspiration

I wanted a daily game with the "one more go tomorrow" pull of Wordle, but with more creative choice than guessing a word. City-builders are fun because every town looks different. A daily puzzle is fun because everyone faces the same challenge. Hamlet is both, sized for a two-minute break.

## What it does

Each day, a new Hamlet post appears in the subreddit. Everyone gets the same 5×5 plot, the same rocks and pond, and the same 15 tiles in the same order.

- **Place one tile at a time.** You see the current tile and the next two.
- **Preview before you commit.** Tap a square and floating numbers show how many points every affected tile would gain or lose. Tap again to build. There's no undo.
- **Six tiles, one line each.** Cottages love Trees and hate Mills, Mills need Fields, Wells serve Cottages, and Markets want variety.
- **A rule of the day** changes the best strategy, such as "Market Day: Markets score double" or "Lantern Night: +5 for each filled row".
- **Rules one tap away.** A **?** beside the score opens a short sheet with every tile's points, today's rule and the medal targets, without leaving the game.
- **Free build any time.** Before your first tile of the day, you can try a Free build on a random plot (not scored) to get a feel for the tiles, then come back to the daily.
- **The Mayor.** Each day's puzzle is solved in advance by a beam search, and your medal (Bronze, Silver, Gold, or "Out-built the Mayor!") depends on how close you get. There's a real goal even if you're the first person to play.

After building, you get one results card: your score and medal, the percentile of villagers you out-built, a chart of everyone's scores, your streak, and a countdown to tomorrow's plot. From there you can:

- post a Wordle-style emoji grid of your town to the comments,
- browse the day's top towns and the Mayor's town,
- keep playing in Free build on a random plot,
- or join the subreddit so tomorrow's plot shows up in your feed.

## Why it's Reddit-y

- **Built around the community, not about Reddit.** Every result is compared with the people who played the same plot today, and the top towns invite comparison and discussion.
- **The comment thread becomes a gallery.** "Share my town" posts a readable emoji grid of your village, so the daily post fills with towns to compare and argue about. It posts only when you tap it, from your account, and the button says so.
- **Native daily rhythm.** A scheduled job creates a new post every day at 00:00 UTC. Old posts stay playable, and their feed preview points to today's hamlet.
- **Open to everyone.** Logged-out visitors can play a practice run. If they log in afterwards, their finished town is saved to their streak (unranked, to keep the leaderboard fair).

## How I built it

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
- I built it with an AI coding assistant (Claude Code) as a pair programmer.

## Challenges

- Making a placement game readable at a glance. The ghost preview with floating +/− numbers on every affected tile was the breakthrough: the rules teach themselves.
- Keeping the Mayor fast enough to solve each day's puzzle on the server. I rescore only the cells a placement can affect.
- Following Reddit's inline rules: the feed preview had to fit its space, never trap scrolling, and stay light.

## What I learned from playtesting

- **Popups must close when you tap outside them.** A ✕ button wasn't enough, because tapping outside is the first thing people try.
- **Reddit's expanded view on a laptop is short and wide.** A one-column layout made people scroll, so wide screens now get two columns.
- **Details belong on top of what they explain.** Tapping a built tile used to show its rule below the tray and push the page down. Now it appears over the tray.
- **Say exactly what "next to" means.** A tester asked whether diagonal tiles count, so the rules now say "up, down, left or right, not diagonal".
- **Let people warm up.** A tester lost points to early mistakes on their first day, so Free build is now one tap away before the daily starts.

## What's next

- Streak flair for regular players.
- Push-notification reminders before a streak breaks.
- Community-suggested rules of the day.
- A weekly "Grand Plot" on a bigger board.

✂ ---- stop copying ----

### Built with

Type each one, then pick it from the suggestions or press Enter: `devvit` · `typescript` · `react` · `tailwindcss` · `vite` · `hono` · `redis` · `vitest` · `playwright`

### "Try it out" links

- https://www.reddit.com/r/MakeHamlet/comments/1ybpbya/hamlet_4_fishing_day/ (demo post, see "Demo post" below)
- https://www.reddit.com/r/MakeHamlet
- https://github.com/mohitagarwal24/Hamlet (public)
- https://www.youtube.com/watch?v=GDRukxSFPT0 (video)

### Image gallery (3:2 looks best, under 5 MB each)

Take real screenshots on Reddit and upload them in this order:

1. **The post in your feed** (phone): the inline preview with "Build today's hamlet".
2. **Placing a tile** with the floating preview numbers. Take it in **Free build** so it doesn't reveal a daily puzzle.
3. **The results card** (phone): medal, percentile, score chart, streak.
4. **The comment thread** with shared towns. This shows the Reddit-y side best.
5. **Laptop, expanded view:** the two-column layout.
6. **Dark mode** (optional).

### Video demo link (optional, but judges may score from it)

Must be **under 1 minute**, **real footage of the game on the device**, and **public** on YouTube or Vimeo. Shot list for a phone screen recording, about 50 seconds:

| Time | Show |
|---|---|
| 0–5 s | Scroll the Reddit feed to the Hamlet post and tap "Build today's hamlet" |
| 5–20 s | Tap a square to show the preview numbers, tap again to build. Place 3–4 tiles |
| 20–25 s | Tap **?**, then tap outside to close it |
| 25–40 s | Place the last tiles. The results card appears: medal, percentile, chart |
| 40–50 s | Tap "Share my town" and scroll the comments full of towns |
| 50–55 s | (Optional) Laptop: the same game in the two-column layout |

Record your real daily run in one take, trim the start and end, and upload it as **Public**.

- Video: https://www.youtube.com/watch?v=GDRukxSFPT0 (check it's set to **Public**, not Unlisted)

## 3. Additional info (hackathon questions)

- **App listing:** https://developers.reddit.com/apps/hamlet-daily
- **Demo subreddit** (public, under 200 members): https://www.reddit.com/r/MakeHamlet
- **Demo post:** https://www.reddit.com/r/MakeHamlet/comments/1ybpbya/hamlet_4_fishing_day/
  - Before submitting, swap in the daily post with the most players and shared towns. Judges will open it, and a lively comment thread helps the Reddit-y score. Old posts stay playable, and their feed preview points to today's hamlet.
- **Prize category:** Best Daily Game. **Don't** choose Best Ported Daily Game, because Hamlet is a new game.
- If a question asks about generative AI: *"I used an AI coding assistant (Claude Code) to help write the code, including the code that draws the tile art, and the game's text. The game doesn't use AI while you play."* Adjust it to match how you actually worked.

## 4. Submit

Accept the terms and press **Submit**. Check the project page shows "Submitted" for the hackathon. Then, until Dec 16:

- keep r/MakeHamlet public and Hamlet installed,
- stay under 200 members,
- don't change the app after Dec 8, 6 pm PT,
- don't publish the app until judging ends.
