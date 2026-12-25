# Orb Studio production

The standalone Vercel project serves [Orb Studio](https://orb-battle-ground.vercel.app/). No Git integration or publishing credentials are needed. A push to main does not change the live site. From orb-battle/arena with an authenticated Vercel CLI, run

```sh
npm ci --prefix cloud
npm run build --prefix cloud
npm ci --prefix launch/ui
stage=$(mktemp -d)
python3 launch/build.py "$stage" dusk &&
  (cd "$stage" && vercel link --project orb-battle-ground --scope max-abac --yes &&
   vercel deploy --prod --scope max-abac --yes)
node source/saved-test.mjs https://orb-battle-ground.vercel.app/
```

Only deploy a fresh staging folder. Keep the build ID in sync with source/saved.mjs for compatible engines. The website uses the same Supabase project as the configured loopback site. The production migrations are applied. Never reapply them on release. Keep the Google website OAuth secret in Supabase.

Check both Saved pages, the Vercel Web Analytics dashboard and runtime logs for Studio browser failure events. Logs contain category labels only from the reporter. Do not send error strings or replay links. Roll back by promoting the previous verified deployment in the Vercel project. This does not roll back the database.

## Studio controls

The website uses shadcn/ui with the Radix Nova preset and Lucide icons. Run `npm ci --prefix launch/ui` when setting up the project or changing the UI lockfile. Each call to `launch/build.py` builds the controls automatically. Use a staging build for visual review. The raw game HTML is also used independently and retains its own controls.

- Edit the home actions and feedback forms in `launch/ui/render.tsx`. React renders them to HTML at build time.
- The existing simulation, account and admin pages create some native controls at runtime. `launch/ui/controls.js` applies the same shadcn variants and slots to those nodes. Preserve their IDs, focus and listeners. Portraits, charts and other illustrated targets keep their custom layout.
- Edit the palette in `launch/ui/theme.css`. `studio.css` limits Tailwind scanning to this package and omits the global reset. Keep the dashboard’s existing `.table` wrapper independent of Tailwind display utilities.
- Run `npm run typecheck --prefix launch/ui` and the loopback checks below. Exercise the Growth report on a narrow phone when changing table styles.

## Local design review

Use a fresh staging directory for each alternative after building the cloud client. The optional design argument selects the page palette across navigation. The Light arena switch affects only the preview and game recording. Dusk is the approved production theme and build default. Ivory is a local design alternative.

```sh
ivory=$(mktemp -d)
dusk=$(mktemp -d)
python3 launch/build.py "$ivory" ivory
python3 launch/build.py "$dusk" dusk
```

Serve each staged `public` directory on loopback with clean URLs and the staged security headers. Run these checks against each origin. They use local browser fixtures and intercept external requests. A manual feedback submission can still reach the configured database.

```sh
node launch/check-navigation.mjs http://127.0.0.1:8891
node launch/check-feedback.mjs http://127.0.0.1:8891
node launch/check-controls.mjs http://127.0.0.1:8891
node launch/check-insights.mjs http://127.0.0.1:8891/
```

Check both homes at narrow and wide sizes. Verify the four Racer tabs across Race, Music race, Scaling and Saved. Confirm that feedback can be opened and dismissed on both homes and each result. Keep unreleased changes out of the public patch notes until release review.

## Matchup links and weekly polls

On the computer holding the completed render, run the following from orb-battle/arena. The link generator reads one metadata file and prints a website URL. It never edits a post, invokes the uploader or reads credentials.

```sh
node launch/matchup-link.mjs /path/to/metadata.json
node launch/check-links.mjs https://orb-battle-ground.vercel.app/ /path/to/metadata.json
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

Run node launch/check-creators.mjs against the public site for read-only checks and node cloud/test.mjs with a local server for intercepted private flows.

## Account menu and patch notes

The existing sole owner is already registered. Apply the dashboard access migration `20261224000100_dashboard_access.sql` after the earlier migrations and before releasing the account menu. It changes no memberships and returns only the caller’s own access flag. A failed check hides the link. Report authorization remains in the database.

Run `node launch/check-dashboard.mjs http://127.0.0.1:8864 /path/to/pglite-project` against a clean-URL staging server. The test runs real PostgreSQL access checks in memory and intercepts Google and Supabase requests locally.

## Patch notes on main

1. Before every push to `main`, compare outgoing commits with the live site and the last public entry. Cover player-facing changes available to players now or shipping in the same verified deployment. Defer staged features until their release. Skip admin-only work, infrastructure, tests, bots and experiments such as V12.
2. For each release, prepend a dated article to `launch/patch-notes.html` in a follow-up commit in the same push. Use the actual release date, short feature commit ID, correct game tags and concise player benefits. Group related changes and avoid duplicate entries. Never invent a public change for a maintenance push.
3. Build a fresh staging site, verify All updates, Battle and Racer filters, and check both home links on desktop and mobile. Run the dashboard check above. When deployment is authorized, verify the entry on the live page. Record any pending releases in the handoff.

The public page at `/patch-notes` uses short release commit IDs for version labels. Edit `launch/patch-notes.html` only for verified releases. Use `data-games="battle racer"` for shared entries. Both home pages and the notes page reuse `launch/social.html`.

## Visitor counting

Apply `20261225000100_audience.sql` after the dashboard access migration and before deploying these pages. It preserves previous events as unfiltered history. The new owner-only aggregates return no account, session or visitor IDs. The existing Studio and Growth reports retain their historical definitions and may include earlier internal activity.

- **Overview** counts distinct non-owner signed-in accounts sitewide, including those who have never played. Last sign-in measures authentication, not daily use. An account created by a tester still counts unless it is the owner. Anonymous visits do not create accounts.
- **Players** counts filtered activity across both games or one game. Sessions are tab-scoped with 30 minutes of inactivity. Starts exclude passive feed views. The finish metric is conservative and excludes sessions with a skip. Reported export clicks are requests, not proof of downloads. Feed duration uses clips with an end event. Cross-game measures a shared session with at least one start in each game.
- **Visitors** are distinct opted-in browser IDs. Coverage is the share of sessions with at least one such ID. Opt-in is optional under Settings → Feedback & privacy → Studio insights. Multiple devices can count twice. A shared browser may combine people. Never add registered users to visitors. Day 1/7/30 requires play on that specific later UTC date, with complete observation days and a maximum 120-day lookback.
- **Test traffic** is omitted going forward. Signed-in batches use the existing session and are discarded server-side for the owner. Use `?internal=1` for Codex and other testing even when signed out. The flag lasts for the tab. The dashboard checkbox persists in this browser across sign-outs. WebDriver is skipped. These are measurement controls, not bot detection or access controls. Unmarked guests may include staff or bots. Third-party platform analytics have separate definitions.

For the weekly review, start with opt-in browsers that played in the last seven days and Day 7 play retention. Check coverage and eligible counts before interpreting a change. Compare Battle and Racer separately. If visitors arrive without starting, inspect first-screen and device rates. If starts rise but finishes fall, check skips, errors and the specific modes affected. When finishes are healthy, look for a second start, a saved replay, a shared link or a feed remix. Keep export requests distinct from successful downloads, and avoid treating a copied link as a new referral. Matchups are ranked by observed sessions, not estimated popularity.

Run `node launch/check-traffic.mjs`, `node launch/check-dashboard.mjs <loopback-origin> <pglite-project>` and `node launch/check-insights.mjs <loopback-origin>/` from the arena directory.

## Insights and Watch

Apply migrations in order through 01200. The private dashboard at /admin checks the authenticated user against orb_admins inside the database on every report. No account email or elevated key belongs in the web build. Removing this row blocks subsequent reports. Event ingestion is public and session throttling is best effort. Treat counts as directional, particularly after traffic spikes. The feedback inbox is untrusted text.

For referral reporting add src=youtube and a short campaign code to a normal site or matchup URL. No video title or user identities are needed. First-party session measurement is separate from Vercel diagnostics. Return measurement requires opting in under Settings. Skips also reach the result screen.

The YouTube tab uses the Orb Reports Server web client in the independent Orb Studio Reports project. Register the exact production /admin callback. Set ORB_REPORTS_CLIENT_SECRET and ORB_REPORTS_KEY (32 random bytes encoded as hex) as production secrets. Changing the encryption key requires reconnecting. The server validates the Supabase owner on each request, checks the channel name on first authorization and pins its ID on future reads. Disconnect clears the encrypted grant. Google authorization can be revoked separately. Do not use credentials from publishing. The channel selector is independent of website login.

The Watch feed at /watch and /watch?mode=race reads published portrait recipes. For You ranks upcoming posts in this tab using recent reactions, skips, completions and matchup variety. Select For You again to tune or disable it. Following uses the existing creator graph. The feed runs one local simulation. No movie storage or automated publishing is involved.

With the staged site served at a root URL supporting clean URLs, run node launch/check-insights.mjs and node launch/check-shorts.mjs with that URL as the first argument. The former uses test fixtures for authentication and reports. The latter reads the public feed and uses isolated browser storage.

## YouTube matchup discovery

Set ORB_PUBLIC_VIDEO_KEY in production to a separate server key restricted to YouTube Data API v3. Play and Watch request /api/releases on demand. The endpoint caches the latest 50 public channel entries for up to ten minutes and requires no owner session. On errors the browser uses the last dashboard snapshot. Matching a public video in Watch links the Studio post to its original. Importing new posts into Community remains a separate owner dashboard operation.

Apply migration 01000 after the owner dashboard. Opening or refreshing /admin#youtube checks the newest 50 uploads with the reporting client's read-only grant. Only public releases with a supported Arena tag, two known opponents, matching rules and one seed that reproduces the published duration are listed. Ambiguous matches and legacy formats are skipped. No upload workspace or publisher secret is needed. The index expires after 28 days without a successful refresh. A new Studio recipe stays in Community if a video ages out. Refreshes preserve likes. Update the versioned recipe resolver and tests if production rules change.

Use /play?src=youtube&campaign=profile as the channel profile destination. The private YouTube report offers a Copy link action per release. A link of the form /play?src=youtube&v=VIDEO_ID goes straight to the matching setup while it is indexed. Unavailable videos fall back to browsing. Recipes reproduce starting conditions and can diverge during playback, particularly in long relays. Opening a tagged link in a normal browser contributes to the analytics counts.

The dashboard counts sessions that arrive via a tagged link or recognized YouTube referrer. A profile visit and a subsequent video selection share one session. Their source rows overlap. Plays, results (including skips) and saves are counts of sessions with those events, scoped to the selected date range. They do not identify unique channel viewers. These website counts use UTC while channel reports use Pacific dates and may lag.

Run node launch/check-video-links.mjs against a staged or deployed clean-URL site with the two initial YouTube matchups synced. This test intercepts event writes, checks signed-out setup, and exercises a Racer fixture without publishing it. Run node launch/check-youtube.mjs for the isolated credential tests.

## Daily challenges and creator rankings

Migration 01100 stores private daily completion dates. The guest streak uses local storage. /?daily=1 and /?daily=1&mode=race rotate through 45 curated setups per game at midnight UTC. Finishing without a skip earns one mark regardless of the prediction. Marks are self-reported and carry no public rewards.

Migration 01200 computes per-game public standings on /rank and /rank?mode=race. Only listed creators with published posts appear. Each of the first five posts earns 5 XP, each external like earns 5 XP and each distinct external supporter earns 10 XP. Each 50 XP adds a level. Unpublishing or removing likes can lower a score.

Run node launch/check-rank.mjs and node launch/check-recommend.mjs offline. Run node launch/check-daily.mjs and node launch/check-shorts.mjs with a staged or production URL ending in a slash.

## Growth and retention

Apply 01300 before deploying the new event labels. The owner-only /admin#growth report accepts 7, 30 or 90 calendar days including today. Weekly change always compares two complete UTC weeks of seven rolling days. Growth excludes error events and game-specific reports exclude the shared video library. Sessions may span midnight or visit both games. Their daily counts need not sum to the distinct period total.

Only browsers that choose Include return visits contribute to cross-day reporting. First seen uses the available trailing 120 days for that filter. Returning browsers had a visit on a later UTC date, including today. D1, D7 and D30 use exact dates and exclude incomplete follow-up days. The cohort table groups by the first observed date or first-day behavior. First-day behavior groups overlap. Neither the comparisons nor the invite and calendar campaign tags establish causality. A calendar download request does not establish import or attendance. No messages are sent.

Run node launch/check-growth.mjs /path/to/isolated-test-project with @electric-sql/pglite installed there to exercise the migration in memory. Run check-return.mjs, check-daily.mjs and check-insights.mjs under launch with a trailing-slash website URL for isolated browser fixtures.

### Navigation regression check

Run `node launch/check-navigation.mjs http://127.0.0.1:8873` from the arena directory against a clean-URL local build, substituting its port. Chromium clicks from the home screen through Battle, catalog, preferences, Racer, the watch feed, library, patch notes and rankings. The test blocks external requests and exercises a failed library load followed by a successful retry. It checks 320, 568 (landscape), 768 and 1366 pixel widths. Use the dashboard fixture separately for identity and permissions. Keep browser captures outside release builds.
