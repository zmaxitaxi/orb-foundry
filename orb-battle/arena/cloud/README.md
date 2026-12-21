# Private studio storage

The production project **Orb Studio** has the migration applied and Google enabled using a separate website OAuth client. Only the browser publishable key is included. Keep the OAuth secret inside Supabase. The website uses its own sessions and does not require any YouTube access.

## Local development

The local configuration in `source/saved.mjs` is restricted to `http://127.0.0.1:8749` at the root, `/index.html` and `/watch.html`. To run a fresh checkout from the arena directory, build the browser module and start the server on loopback.

```sh
npm ci --prefix cloud
npm run build --prefix cloud
PORT=8749 node serve.mjs
```

Open [Saved battles](http://127.0.0.1:8749/?saved=1) or [Saved races](http://127.0.0.1:8749/?saved=1). The current local replay compatibility ID is `arena-e901858`. The configured loopback origin connects to the same live library. Use a disposable project for development with real writes. Do not reapply the migration to an initialized database.

## Configuring another deployment

Other origins load no account code or external requests for this feature by default. On a configured HTTPS site, saving or opening Saved loads the SDK. New saves sync automatically while signed in. Pending writes are scoped to the account and engine version and retry on reconnection or opening Saved. Google sign-in is optional. Saves always start on the device. **Back up** copies all missing browser entries for that studio into the signed-in account on request. **Cloud** reads private copies without persisting them in guest storage. Sign out keeps guest items intact. Cloud deletion needs confirmation and affects only that copy. Editing the display name creates the optional profile. No session is shared with the publishing system.

1. Apply the SQL in `supabase/migrations` to a dedicated development Supabase project. Run the two-user checks below before exposing the feature.
2. Configure [Google login](https://supabase.com/docs/guides/auth/social-login/auth-google) in that project's Auth settings. The Google redirect URI is the provider callback shown by Supabase. Add the exact studio URLs with `?saved=1` and `?saved=1&mode=race` to Supabase's [redirect allowlist](https://supabase.com/docs/guides/auth/redirect-urls). The [PKCE exchange](https://supabase.com/docs/guides/auth/sessions/pkce-flow) must finish in the same browser.
3. In this directory run `npm ci` then `npm run build` to bundle the locked official JS client. Serve only `cloud/studio.mjs` and generated `cloud/supabase.mjs` next to the arena entry point under its `cloud/` subdirectory. Serve over HTTPS, with module MIME types. Never publish node_modules.
4. Inject the following public metadata in the deployed HTML head during the site build, replacing placeholders. Never use a service key, OAuth secret or publisher credentials. Removing these tags disables the feature.

```html
<meta name="orb-project" content="https://PROJECT_REF.supabase.co">
<meta name="orb-publishable-key" content="sb_publishable_REPLACE">
<meta name="orb-build" content="ENGINE_RELEASE">
```

Only the current engine release is shown. Use the same ID for compatible deployments. Local records currently have no engine ID, so backing up a legacy save associates it with the active build. Two simultaneous backup requests from separate devices can create duplicate records. This feature does not upload MP4s.

## Browser verification

Install the arena's Playwright dependencies and build the SDK as above. From the arena directory run `python3 -m http.server 8795 --bind 127.0.0.1`, then run both `node cloud/test.mjs http://127.0.0.1:8795/` and `node cloud/test.mjs http://127.0.0.1:8795/watch.html`. The test injects placeholder metadata, uses the real client and intercepts all remote requests. It exercises the Google redirect, mock callback, profile edit, two separate libraries, manual and automatic backup, offline retry, cloud deletion and sign-out. It does not exercise a real identity provider, SQL engine or RLS enforcement.

## Client contract

Use a signed-in Supabase session and the public client key. Never expose a service role key. A profile is optional. Insert a display name in `orb_profiles` after sign-in and update it by authenticated user ID. Ownership and timestamps come from the database.

For each explicit cloud save, insert an immutable record in `orb_replays`. The database assigns a UUID. The browser compares sorted configurations with the cloud list before enabling backup. Map the studio's existing local record as follows.

```js
const row = {
  user_id: user.id,
  game: racing ? 'race' : 'battle',
  engine_version: buildId,
  config: Object.fromEntries(new URLSearchParams(record.query)),
  result: record.result
}
```

Use a build identifier tied to a reproducible engine release. List by game, newest first. Rebuild parameters with `new URLSearchParams(row.config)` and run the matching engine's input validation. The database checks structure, mode, names, size and seed bounds. Roster membership and optional settings depend on the engine. Treat results as user-provided labels, never as verified scores. Render text safely. Deleting a profile leaves the library intact. Deleting the auth user removes both.

## Verification on a disposable local database

1. Apply the migration and create two test sessions A and B. Use the normal client for all access checks.
2. As A, create a profile and save both a battle and a race. Verify exact parameter round trips, including zero and 4294967295 seeds. Retry one UUID and confirm only one row exists.
3. As B, verify A's profile and recipes cannot be read, updated or deleted. Explicitly supplying A's user ID on insert must fail. Confirm anonymous clients cannot access either table.
4. Reject empty names, missing competitors, negative or oversized seeds, nested configs, cross-game fields and navigation keys such as savedRun.
5. Delete A's race and confirm the battle remains. Delete A's auth account and verify its records are gone while B's remain.
