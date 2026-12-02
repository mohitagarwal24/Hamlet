# Hamlet community kit

Everything to paste into Reddit, in the order you'll need it. Images are in this folder.

> **Timing:** until judging ends (Dec 16), keep the judging subreddit under 200 members. Sections 1–6 set up the subreddit and are safe now. For promotion, see [promotion.md](promotion.md): Part 1 is safe now, Part 2 waits until the app is published.

---

## 1. Subreddit settings

Find these under **Mod Tools → General settings** and **Community appearance**.

| Setting | Value |
|---|---|
| Community type | **Public** |
| 18+ | Off |
| Topics (up to 3) | Gaming, and the closest puzzle or casual-games topics offered |
| Icon | `subreddit-icon.png` (300×300) |
| Banner | `subreddit-banner.png` (2160×256: double the 1080×128 minimum, so it stays sharp) |

**Description** (fits Reddit's 500-character limit):

> Hamlet is a daily village-building puzzle you play right here on Reddit. Everyone gets the same 5×5 plot and the same 15 tiles. Place them one at a time, with no undo, then see how your town stacks up against everyone else's. A new hamlet every day at 00:00 UTC.

If you create a new subreddit, its name is permanent, so check spelling and capitals before you confirm. The plan is **r/MakeHamlet** (r/Hamlet is taken). The game itself is still called Hamlet.

---

## 2. Rules

Add these under **Mod Tools → Rules**.

1. **Be kind.** Celebrate good towns and help new players. No harassment or personal attacks.
2. **No spoilers: never reveal the tile order.** See the exact fields below.
3. **Share towns in the pinned thread.** Use "Share my town" in the game. It replies under the pinned "Share your hamlet here" comment on each daily post.
4. **Keep it about Hamlet.** Strategy, feedback, bug reports and ideas are all welcome. No unrelated self-promotion.
5. **Report bugs with the Bug flair.** Say what happened and whether you were on the phone app or desktop.

Fields for rule 2, all within Reddit's limits. Set it to apply to **posts and comments**.

| Field | Text |
|---|---|
| Rule (100 max) | No spoilers: never reveal the tile order |
| Report reason (100 max) | Reveals the tile order (spoiler) |
| Description (500 max) | The tile order is the puzzle, and it's the same for everyone. Don't reveal it in any form: no lists of upcoming tiles, no screenshots of the tile tray mid-game, no move-by-move walkthroughs, and no hints like "save a spot for the Market". This applies to every day's puzzle, in posts, comments, titles and images. Sharing your finished town with Share my town is fine, and so is general strategy, like "Mills love Fields". |

---

## 3. Post flair

Add these under **Mod Tools → Post flair**.

| Flair | Who can use it |
|---|---|
| Daily | Mods only. Hamlet creates this one and adds it to every daily post. |
| Announcement | Mods only |
| Strategy | Everyone |
| Feedback | Everyone |
| Bug | Everyone |
| Idea | Everyone |

---

## 4. Welcome message

Find this under **Mod Tools → Welcome message**.

> Welcome to Hamlet! 🏡 Every day there's a new plot and 15 tiles, the same for everyone. Open today's pinned post to build your village, then share your town in the pinned comment. Strategy tips and ideas are always welcome here, but please never reveal the tile order.

---

## 5. "How to play" post

Post this yourself and **pin it in the second slot**. Hamlet uses the first slot for each daily post.

**Title:** How to play Hamlet (start here)

**Body:**

> **Hamlet is a tiny village puzzle with a new plot every day.** Everyone gets the same plot and the same 15 tiles in the same order.
>
> **How to play**
> 1. Open today's pinned Hamlet post and tap **Build today's hamlet**.
> 2. You'll see the tile to place now and the next two. Tap any tile to read its rule.
> 3. Tap a square to preview: green and red numbers show what each tile would gain or lose.
> 4. Tap the same square again (or **Build**) to place it. **There is no undo.**
> 5. After 15 tiles you get your score, your medal, and how you did against everyone who played today.
>
> **Tiles** ("next to" means sharing an edge; diagonals don't count)
> - **Cottage:** +2 per Tree next to it, −2 per Mill next to it
> - **Tree:** +1 per Tree next to it
> - **Field:** +3 if next to a Mill
> - **Mill:** +2 per Field next to it
> - **Well:** +2 per Cottage next to it
> - **Market:** +2 per different kind of tile next to it
>
> **Rule of the day:** each day has one twist, like *Market Day* (Markets score double) or *Lantern Night* (+5 per completely filled row). Check the chip at the top of the game.
>
> **Medals:** each day's puzzle is solved in advance by "the Mayor". Get 50% of the Mayor's score for Bronze, 70% for Silver, 85% for Gold, or beat it to **Out-build the Mayor**.
>
> **Share your town:** after you finish, tap **Share my town in the comments**. You'll see exactly what will be posted before it goes up.
>
> **No spoilers:** never post the tile order, or hints about which tiles are coming. Everyone should get to discover them.
>
> Found a bug or have an idea? Post it with the **Bug** or **Idea** flair.

---

## 6. Starter posts

Post one every couple of days, not all at once. Reddit's advice is to have about 10 posts before you invite people; the daily Hamlet posts count toward that.

- **[Strategy]** What's your plan on Lantern Night: fill rows, or chase big combos?
- **[Idea]** Which tile or rule of the day should Hamlet add next?
- **[Feedback]** Bug reports and feedback thread: tell me what felt confusing
- **[Strategy]** Post your best score this week, and the trick behind it

---

## 7. Promotion

All promotion posts, with where and when to use them, are in [promotion.md](promotion.md).

---

## 8. App catalog (Developer Portal)

Go to **developers.reddit.com → your app → Developer Settings → In-app catalog**. Reddit uses this for the Games catalog and featuring, and it's required before you can apply.

| Field | Value |
|---|---|
| Promotional icon | `catalog-icon.png` (512×512) |
| Featuring asset (video) | `catalog-featuring.mp4` (1500×1000, 12 seconds) |
| Fallback asset | `catalog-fallback.png` (1500×1000, the video's last frame) |
| Tile image | `catalog-tile.png` (560×256) |
| Featuring description (35 max) | Build a tiny village every day |
| Tile tagline (20 max) | Daily village puzzle |
| App category | Game |
| Subcategory | **Game - Puzzle** if the list has it, otherwise Game - Strategy |
| Featured subreddit | Your public Hamlet subreddit, without `r/` |
| Post sort order | **New** |
| Post flair | **Daily** |

Hamlet puts the Daily flair on every daily post, so **New + Daily** always sends players to today's game rather than a discussion post.

**Submit for review** sends the assets to Reddit's app review. The hackathon asks entrants not to publish before judging ends, so wait until after Dec 16 to press it.

To change the artwork, edit `src/client/dev/brand.tsx` or `reel.tsx` and re-export with `scripts/brand-assets.mjs`.
