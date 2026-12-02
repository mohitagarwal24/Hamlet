# Hamlet community kit

Everything to paste into Reddit, in the order you'll need it. Images are in this folder.

> **Timing:** until judging ends (Dec 16), keep the judging subreddit under 200 members. Sections 1–7 are safe now (Feedback Friday is meant for apps that aren't published yet, and one post won't bring 200 members). Sections 8–10 are for after the app is published.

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
2. **Share towns in the pinned thread.** Use "Share my town" in the game. It replies under the pinned "Share your hamlet here" comment on each daily post.
3. **Keep it about Hamlet.** Strategy, feedback, bug reports and ideas are all welcome. No unrelated self-promotion.
4. **Report bugs with the Bug flair.** Say what happened and whether you were on the phone app or desktop.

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

> Welcome to Hamlet! 🏡 Every day there's a new plot and 15 tiles, the same for everyone. Open today's pinned post to build your village, then share your town in the pinned comment. Strategy tips and ideas are always welcome here.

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
> Found a bug or have an idea? Post it with the **Bug** or **Idea** flair.

---

## 6. Starter posts

Post one every couple of days, not all at once. Reddit's advice is to have about 10 posts before you invite people; the daily Hamlet posts count toward that.

- **[Strategy]** What's your plan on Lantern Night: fill rows, or chase big combos?
- **[Idea]** Which tile or rule of the day should Hamlet add next?
- **[Feedback]** Bug reports and feedback thread: tell me what felt confusing
- **[Strategy]** Post your best score this week, and the trick behind it

---

## 7. r/Devvit: Feedback Friday

Reddit's launch guide recommends this. Cross-post your daily Hamlet post to r/Devvit and choose the **Feedback Friday** flair.

**Title:** Hamlet: a daily village puzzle (same plot and tiles for everyone). Feedback welcome!

**Comment to add under it:**

> Hi! I built Hamlet for the Game of the Day hackathon. Every day there's one 5×5 plot and 15 tiles, the same for everyone. You see the next two tiles, preview the points, and there's no undo. Results compare you with everyone else and with "the Mayor", a solver that plays the day in advance.
>
> I'd love feedback on:
> - Did you understand the game within your first tile or two?
> - Did the tile rules feel fair? Did any tile feel useless?
> - Phone app or desktop: did anything look off?
>
> Thanks for playing!

---

## 8. r/GamesOnReddit

Cross-post a daily Hamlet post with the **Feedback** flair.

**Title:** Hamlet: build a tiny village every day, then compare towns with everyone

---

## 9. After the app is published

- **r/newreddits** and **r/promoteareddit:** Reddit's help pages name both as places that welcome new communities. Use this title: *"r/MakeHamlet: Hamlet, a daily village-building puzzle you play right on Reddit"*.
- **Message to the mods of related communities** (daily-puzzle or casual-games subreddits). Send these one at a time, never as a mass message:

> Hi! I run r/MakeHamlet, home of Hamlet, a small daily puzzle game that's played right on Reddit: same plot and tiles for everyone, about 2 minutes a day. Would you be open to listing it as a related community, or is there a format you'd prefer, like a one-time post or a weekly thread? Happy to follow whatever your rules are. Thanks!

---

## 10. App catalog (Developer Portal)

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
