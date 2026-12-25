# Orb Studio · Orb Battle Ground and Orb Racer

Both websites ship from this directory in a single [Orb Studio deployment](https://orb-battle-ground.vercel.app/). Run the commands below from `orb-battle/arena`. The standalone simulator and the Next.js course lab have separate entry points.

[Preview locally](#local-design-review) · [First play on phones](#first-play-on-phones) · [Visitor counting](#visitor-counting) · [Patch notes](#patch-notes-on-main) · [Release](#production-release)

| Path | What to check on phones in this build |
| --- | --- |
| `/` | **Play battle** starts immediately. **Create battle** opens the lineup editor. |
| `/?site=racer` | **Quick race** starts a Music race with one tap. **Create race** opens the course builder. |
| `/racer-lab/` and `/?mode=race` | Check the custom course and Music race experiences separately. |
| `/play` | Choose a video matchup, review the setup and press Play. |
| `/admin` | Only the registered owner can read reports. Start with Overview and compare mobile starts by game. |
| `/patch-notes` | Check the shared release history and both game filters. |

## Production release

**First-play rollout** · Verify the database migration history through `20261225000100_audience.sql`. Apply [the first-play migration](../cloud/supabase/migrations/20261225000200_first_play.sql) once immediately before shipping the matching website build. Treat filtered session reporting as a new baseline from that rollout. See [Visitor counting](#visitor-counting) for old-client and rollback behavior.

The standalone Vercel project has no automatic deployment on push to main. Review the [patch notes checklist](#patch-notes-on-main) and test locally first. Only run the following with approval to release and an authenticated Vercel CLI.

```sh
npm ci --prefix cloud
npm run build --prefix cloud
npm ci --prefix launch/ui
stage=$(mktemp -d)
python3 launch/build.py "$stage" dusk &&
  (cd "$stage" && vercel link --project orb-battle-ground --scope max-abac --yes &&
   vercel deploy --prod --scope max-abac --yes)
```

Only deploy a fresh staging folder. Keep the build ID in sync with source/saved.mjs for compatible engines. The website uses the same Supabase project as the configured loopback site. Never reapply a recorded migration. Keep the Google website OAuth secret in Supabase.

Open each new production test tab with `?internal=1` for human QA or `?internal=codex` for Codex (use `&` on a URL that already has a query). Until the first-play release is live, use `internal=1` for both. Check both Saved pages, the Vercel Web Analytics dashboard and runtime logs for Studio browser failure events. Logs contain category labels only from the reporter. Do not send error strings or replay links. Roll back by promoting the previous verified deployment in the Vercel project. This does not roll back the database.

## Studio controls

The website uses shadcn/ui with the Radix Nova preset and Lucide icons. Run `npm ci --prefix launch/ui` when setting up the project or changing the UI lockfile. Each call to `launch/build.py` builds the controls automatically. Use a staging build for visual review. The raw game HTML is also used independently and retains its own controls.

- Edit the home actions and feedback forms in `launch/ui/render.tsx`. React renders them to HTML at build time.
- The existing simulation, account and admin pages create some native controls at runtime. `launch/ui/controls.js` applies the same shadcn variants and slots to those nodes. Preserve their IDs, focus and listeners. Portraits, charts and other illustrated targets keep their custom layout.
- Edit the palette in `launch/ui/theme.css`. `studio.css` limits Tailwind scanning to this package and omits the global reset. Keep the dashboard’s existing `.table` wrapper independent of Tailwind display utilities.
- Run `npm run typecheck --prefix launch/ui` and the loopback checks below. Exercise the Growth report on a narrow phone when changing table styles.

## First play on phones

Play battle starts the current Battle setup. Quick race starts the Music race in the current page so the tap unlocks audio. Create race opens the separate course builder. Links from YouTube still show the original setup and wait for Play. Check both orientations and keep the primary actions in view.

The staging build splits the website sound bank into the opening duel, common impacts and per-fighter modules in the hashed static directory. Original samples and offline recording tools remain unchanged. The battle feed loads all packs. A missing pack retains the existing synthesized fallback. The entry-audio check verifies the default payload, shared teams, shuffling and sample equality.

| Mobile startup check | Previous build | First-play build |
| --- | ---: | ---: |
| Battle | 19.93 MB | 2.13 MB |
| Racer | 19.95 MB | 2.15 MB |

This local Chromium check at 390 × 844 counted each requested local file once through home readiness and font loading. The sizes are uncompressed. Actual transfer size and time to play depend on caching, network conditions and device speed. The audio check compared all 127 samples byte for byte.

## Local design review

Build from a fresh staging directory. Dusk is the approved site palette. Substitute `ivory` for an alternate local comparison. The Light arena switch affects the preview and recording independently.

```sh
npm ci --prefix cloud
npm run build --prefix cloud
npm ci --prefix launch/ui
npm run typecheck --prefix launch/ui
stage=$(mktemp -d)
python3 launch/build.py "$stage" dusk && python3 launch/preview.py "$stage"
```

Open [Battle](http://127.0.0.1:8946/) and [Racer](http://127.0.0.1:8946/?site=racer). Pass `--port 8950` to the preview command if the port is busy. The server supports clean URLs, redirects and the shared security headers. It serves static files only. Local previews suppress audience reporting, but signed-in actions and feedback can still reach the configured database. Use the intercepted fixtures below for account and event tests.

For browser checks install the root dependencies and matching browsers once with `(cd ../.. && npm ci && npx playwright install chromium webkit)`. For database tests set `PGLITE_PROJECT` to an isolated project with `@electric-sql/pglite` installed. Run in a second terminal from `orb-battle/arena`.

```sh
origin=http://127.0.0.1:8946
node launch/check-first-play.mjs "$origin"
node launch/check-first-play.mjs "$origin" --webkit
node launch/check-entry-audio.mjs "$origin"
node launch/check-traffic.mjs
node launch/check-dashboard.mjs "$origin" "${PGLITE_PROJECT:?Set the isolated PGlite project path}"
node launch/check-navigation.mjs "$origin"
node launch/check-feedback.mjs "$origin"
node launch/check-controls.mjs "$origin"
node launch/check-insights.mjs "$origin/"
node source/saved-test.mjs "$origin/"
```

Check both homes at narrow and wide sizes. Verify the four Racer tabs across Race, Music race, Scaling and Saved. Confirm that feedback can be opened and dismissed on both homes and each result. Keep unreleased changes out of the public patch notes until release review.

## Matchup links and weekly polls

On the computer holding the completed render, run the following from orb-battle/arena. The link generator reads one metadata file and prints a website URL. It never edits a post, invokes the uploader or reads credentials.

```sh
node launch/matchup-link.mjs /path/to/metadata.json
node launch/check-links.mjs http://127.0.0.1:8946/ /path/to/metadata.json
```

Use the actual published render’s file. Regenerating a schedule can select a different matchup. The link opens the same setup and seed without revealing the result. Browser and rendering runtimes can diverge over long simulations. Label it “Play this matchup”. The browser check reports timing differences and fails on a different winner. For a studio-created match, use the chain icon or Saved → Copy link.

Share /vote for Battle and /race-vote for Racer. Each Monday at 00:00 UTC a new set of three choices opens per game. Choices follow the fixed order in source/community.mjs. Preserve that order during an active ballot. Check results before the weekly reset. The owner can inspect past totals in the Supabase SQL editor with the following query. Picks are zero-based in display order.

```sql
select week_start,game,pick,count(*) as votes
from public.orb_votes group by week_start,game,pick
order by week_start desc,game,votes desc;
```

No poll result changes a schedule. Web Analytics groups direct poll and matchup visits by game under /vote/battle, /vote/race, /play/battle and /play/race. These are reporting labels. Query parameters are excluded from analytics.

## Community discovery

The fourth SQL migration adds public setups and likes. /community opens battles and /race-community opens races. Cards play the normal URL settings. A challenge adds a predicted side (0 or 1) to that URL. Results, profiles, videos and private replay records are never included in a post. Challenge links remain playable after removal.

Publishing creates an independent copy from Saved after confirmation. The database allows up to 12 retained posts per account from the last 24 hours, deduplicates identical configurations per account, and accepts only known settings and orb names. Update the allowlists when adding new content. Trending ranks by likes from the last seven days then posting time. Only the total number of likes, the caller's own like and ownership flags, Studio designation, timestamp, settings and post ID appear in the feed.

Run the browser tests in cloud/README.md against both entry points. Their intercepted requests cover Community without publishing real posts or likes. Verify production with read-only browsing and guest challenges.

## Creator profiles

The fifth migration keeps Google identity and Saved display names separate from the public handle. No account becomes public on signup or publication. Studio picks belong to the official studio profile. Following a public creator works across games. A private creator's published posts remain available without attribution. A user's following list is visible only to that user.

Use /?creator=me for your personal Battle view or /?creator=me&mode=race for Racer. Share links use a stable public reference, never an account ID. The creator directory lists only opted-in profiles. Icons are chosen from the same allowed set in the migration and source/creators.mjs. Stats and badge progress use current public posts per game and exclude self-likes. No tracking was added to the simulator.

Run node launch/check-creators.mjs against the staged site for read-only checks and node cloud/test.mjs with a local server for intercepted private flows.

## Account menu and patch notes

The existing sole owner is already registered. The account menu depends on `20261224000100_dashboard_access.sql`. It changes no memberships and returns only the caller’s own access flag. A failed check hides the link. Report authorization remains in the database.

Run `node launch/check-dashboard.mjs http://127.0.0.1:8864 /path/to/pglite-project` against a clean-URL staging server. The test runs real PostgreSQL access checks in memory and intercepts Google and Supabase requests locally.

## Patch notes on main

1. Before every push to `main`, compare outgoing commits with the live site and the last public entry. Cover player-facing changes available to players now or shipping in the same verified deployment. Defer staged features until their release. Skip admin-only work, infrastructure, tests, bots and experiments such as V12.
2. For each release, prepend a dated article to `launch/patch-notes.html` in a follow-up commit in the same push. Use the actual release date, short feature commit ID, correct game tags and concise player benefits. Group related changes and avoid duplicate entries. Never invent a public change for a maintenance push.
3. Build a fresh staging site, verify All updates, Battle and Racer filters, and check both home links on desktop and mobile. Run the dashboard check above. When deployment is authorized, verify the entry on the live page. Record any pending releases in the handoff.

The public page at `/patch-notes` uses short release commit IDs for version labels. Edit `launch/patch-notes.html` only for verified releases. Use `data-games="battle racer"` for shared entries. Both home pages and the notes page reuse `launch/social.html`.

## Visitor counting

The first-play release requires `20261225000200_first_play.sql` after the existing audience migration. Apply it once with the matching site rollout. The new collector accepts version 2 batches. Old clients stop contributing until they reload. Earlier rows remain in the database as unscreened history under the existing retention policy. Overview, Players, Studio, Growth, Matchups, Double Pick and YouTube site referrals all omit them. A rollback to the older website also stops new counts. Do not reset or replay historical sessions.

The production origin in `traffic.js` and the SQL collector must match. Review both before adding a domain. Browser and database checks reject preview origins and common automation signatures. Request headers alone cannot prove human activity. For release verification use marked QA tabs and inspect the next naturally arriving filtered sessions in Overview. Never manufacture production visits to check the counter.

- **Overview** counts distinct non-owner signed-in accounts sitewide, including those who have never played. Last sign-in measures authentication, not daily use. An account created by a tester still counts unless it is the owner. Anonymous visits do not create accounts.
- **First play** partitions visits into no click or start, clicked without starting, and played. Mobile means the one-tap layout, up to 820 CSS pixels wide or a coarse pointer with a height of 500 pixels or less. A click means browser-trusted activation including keyboard or touch. This excludes scrolling alone. The session timer starts at the first measured event in a tab, includes navigation, rounds to seconds and caps at an hour. The median covers sessions with a start. A signed-in start takes precedence over guest starts in one visit. The server checks membership from the caller. Event records carry no account ID. The count of accounts with a cloud save or daily completion is a separate deduplicated count of existing records during the selected period. It cannot measure everyone who played.
- **Players** counts filtered activity across both games or one game. Sessions are tab-scoped with 30 minutes of inactivity. Starts exclude passive feed views. The finish metric is conservative and excludes sessions with a skip. Reported export clicks are requests, not proof of downloads. Feed duration uses clips with an end event. Cross-game measures a shared session with at least one start in each game.
- **Visitors** are distinct opted-in browser IDs. Coverage is the share of sessions with at least one such ID. Opt-in is optional under Settings → Feedback & privacy → Studio insights. Multiple devices can count twice. A shared browser may combine people. Never add registered users to visitors. Day 1/7/30 requires play on that specific later UTC date, with complete observation days and a maximum 120-day lookback.
- **Known test traffic** is omitted. Start every Codex test tab with `?internal=codex` and every human QA tab with `?internal=1`. A fresh unmarked tab may count. The URL marker is stripped and the exclusion follows same-tab navigation. A confirmed owner login excludes the current tab's pre-login guest session and late batches. The owner browser stays excluded after sign-out unless explicitly opted back in from Overview. Local previews and WebDriver are excluded. Only local fixtures with an intercepted transport simulate guests. Unmarked guests may still include staff or bots. Use Studio for reporting. The optional Vercel page counter skips signed-in visits and cannot resolve account roles or reclassify earlier visits.

For the weekly review, start with opt-in browsers that played in the last seven days and Day 7 play retention. Check coverage and eligible counts before interpreting a change. Compare Battle and Racer separately. If visitors arrive without starting, inspect first-screen and device rates. If starts rise but finishes fall, check skips, errors and the specific modes affected. When finishes are healthy, look for a second start, a saved replay, a shared link or a feed remix. Keep export requests distinct from successful downloads, and avoid treating a copied link as a new referral. Matchups are ranked by observed sessions, not estimated popularity.

**First review after release** · Record the rollout time in UTC. Compare each game's mobile play rate and overall median time to start over the first 100 screened visits across both sites. Show the denominators. Check the share of play sessions that used one-tap play and look at finishes before judging success. A visitor who browsed without playing may have come for another reason. Small groups warrant further observation.

## Insights and Watch

The private dashboard at /admin checks the authenticated user against orb_admins inside the database on every report. No account email or elevated key belongs in the web build. Removing this row blocks subsequent reports. Event ingestion is public and session throttling is best effort. Treat counts as directional, particularly after traffic spikes. The feedback inbox is untrusted text.

For referral reporting add src=youtube and a short campaign code to a normal site or matchup URL. No video title or user identities are needed. First-party session measurement is separate from Vercel diagnostics. Return measurement requires opting in under Settings. Skips also reach the result screen.

The YouTube tab uses the Orb Reports Server web client in the independent Orb Studio Reports project. Register the exact production /admin callback. Set ORB_REPORTS_CLIENT_SECRET and ORB_REPORTS_KEY (32 random bytes encoded as hex) as production secrets. Changing the encryption key requires reconnecting. The server validates the Supabase owner on each request, checks the channel name on first authorization and pins its ID on future reads. Disconnect clears the encrypted grant. Google authorization can be revoked separately. Do not use credentials from publishing. The channel selector is independent of website login.

The Watch feed at /watch and /watch?mode=race reads published portrait recipes. For You ranks upcoming posts in this tab using recent reactions, skips, completions and matchup variety. Select For You again to tune or disable it. Following uses the existing creator graph. The feed runs one local simulation. No movie storage or automated publishing is involved.

With the staged site served at a root URL supporting clean URLs, run node launch/check-insights.mjs and node launch/check-shorts.mjs with that URL as the first argument. The former uses test fixtures for authentication and reports. The latter reads the public feed and uses isolated browser storage.

## YouTube matchup discovery

Set ORB_PUBLIC_VIDEO_KEY in production to a separate server key restricted to YouTube Data API v3. Play and Watch request /api/releases on demand. The endpoint caches the latest 50 public channel entries for up to ten minutes and requires no owner session. On errors the browser uses the last dashboard snapshot. Matching a public video in Watch links the Studio post to its original. Importing new posts into Community remains a separate owner dashboard operation.

Matchup discovery depends on migration 01000. Opening or refreshing /admin#youtube checks the newest 50 uploads with the reporting client's read-only grant. Only public releases with a supported Arena tag, two known opponents, matching rules and one seed that reproduces the published duration are listed. Ambiguous matches and legacy formats are skipped. No upload workspace or publisher secret is needed. The index expires after 28 days without a successful refresh. A new Studio recipe stays in Community if a video ages out. Refreshes preserve likes. Update the versioned recipe resolver and tests if production rules change.

Use /play?src=youtube&campaign=profile as the channel profile destination. The private YouTube report offers a Copy link action per release. A link of the form /play?src=youtube&v=VIDEO_ID goes straight to the matching setup while it is indexed. Unavailable videos fall back to browsing. Recipes reproduce starting conditions and can diverge during playback, particularly in long relays. Opening a tagged link in a normal browser contributes to the analytics counts.

The dashboard counts sessions that arrive via a tagged link or recognized YouTube referrer. A profile visit and a subsequent video selection share one session. Their source rows overlap. Plays, results (including skips) and saves are counts of sessions with those events, scoped to the selected date range. They do not identify unique channel viewers. These website counts use UTC while channel reports use Pacific dates and may lag.

Run node launch/check-video-links.mjs against a staged clean-URL site with the two initial YouTube matchups synced. This test intercepts event writes, checks signed-out setup, and exercises a Racer fixture without publishing it. Run node launch/check-youtube.mjs for the isolated credential tests.

## Daily challenges and creator rankings

Migration 01100 stores private daily completion dates. The guest streak uses local storage. /?daily=1 and /?daily=1&mode=race rotate through 45 curated setups per game at midnight UTC. Finishing without a skip earns one mark regardless of the prediction. Marks are self-reported and carry no public rewards.

Migration 01200 computes per-game public standings on /rank and /rank?mode=race. Only listed creators with published posts appear. Each of the first five posts earns 5 XP, each external like earns 5 XP and each distinct external supporter earns 10 XP. Each 50 XP adds a level. Unpublishing or removing likes can lower a score.

Run node launch/check-rank.mjs and node launch/check-recommend.mjs offline. Run node launch/check-daily.mjs and node launch/check-shorts.mjs with a staged URL ending in a slash.

## Growth and retention

Growth depends on migration 01300. The owner-only /admin#growth report accepts 7, 30 or 90 calendar days including today. Weekly change always compares two complete UTC weeks of seven rolling days. Growth excludes error events and game-specific reports exclude the shared video library. Sessions may span midnight or visit both games. Their daily counts need not sum to the distinct period total.

Only browsers that choose Include return visits contribute to cross-day reporting. First seen uses the available trailing 120 days for that filter. Returning browsers had a visit on a later UTC date, including today. D1, D7 and D30 use exact dates and exclude incomplete follow-up days. The cohort table groups by the first observed date or first-day behavior. First-day behavior groups overlap. Neither the comparisons nor the invite and calendar campaign tags establish causality. A calendar download request does not establish import or attendance. No messages are sent.

Run node launch/check-growth.mjs /path/to/isolated-test-project with @electric-sql/pglite installed there to exercise the migration in memory. Run check-return.mjs, check-daily.mjs and check-insights.mjs under launch with a trailing-slash website URL for isolated browser fixtures.

### Navigation regression check

Run `node launch/check-navigation.mjs http://127.0.0.1:8873` from the arena directory against a clean-URL local build, substituting its port. Chromium clicks from the home screen through Battle, catalog, preferences, Racer, the watch feed, library, patch notes and rankings. The test blocks external requests and exercises a failed library load followed by a successful retry. It checks 320, 568 (landscape), 768 and 1366 pixel widths. Use the dashboard fixture separately for identity and permissions. Keep browser captures outside release builds.
