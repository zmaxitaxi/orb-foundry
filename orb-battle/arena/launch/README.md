# Orb Studio production

The standalone Vercel project serves [Orb Studio](https://orb-battle-ground.vercel.app/). No Git integration or publishing credentials are needed. A push to main does not change the live site. From orb-battle/arena with an authenticated Vercel CLI, run

```sh
npm ci --prefix cloud
npm run build --prefix cloud
stage=$(mktemp -d)
python3 launch/build.py "$stage" &&
  (cd "$stage" && vercel link --project orb-battle-ground --scope max-abac --yes &&
   vercel deploy --prod --scope max-abac --yes)
node source/saved-test.mjs https://orb-battle-ground.vercel.app/
```

Only deploy a fresh staging folder. Keep the build ID in sync with source/saved.mjs for compatible engines. The website uses the same Supabase project as the configured loopback site. Both SQL migrations are applied. Never reapply them on release. Keep the Google website OAuth secret in Supabase.

Check both Saved pages, the Vercel Web Analytics dashboard and runtime logs for Studio browser failure events. Logs contain category labels only from the reporter. Do not send error strings or replay links. Roll back by promoting the previous verified deployment in the Vercel project. This does not roll back the database.
