# Orb Shorts

Run from the repository root with Node 22.12 or later, the locked arena dependencies, FFmpeg with libx264 and AAC, and ffprobe. The site and publisher share the duel painter, simulation modules, Racer effects and sound samples. The website build excludes the upload scripts.

Use the existing locked publisher process, persistent receipt directory and authenticated YouTube client. This entry point replaces the previous publisher invocation within that process. Do not run two publishers. Do not copy credentials or receipts into Git.

- Run `node scripts/shorts/check.mjs` for offline rotation, timezone and collision checks.
- Run `node scripts/shorts/sample-day.mjs` for three actual offline encodes against a fake YouTube client and an idempotent retry. Temporary movies remain in the printed directory.
- Run `node scripts/shorts/run.mjs --batch --dry-run` to plan offline.
- Run `node scripts/shorts/run.mjs --batch --check --date=YYYY-MM-DD` under the existing lock with YOUTUBE_OUTPUT_DIR set to inspect owner inventory without publishing.
- The installed wrapper alone runs `node scripts/shorts/run.mjs --batch --publish` on the current Pacific date. Pin ORB_SHORTS_RECEIPT_ROOT independently to the known absolute YOUTUBE_OUTPUT_DIR. Its arena subdirectory must already exist.

Daily releases are R1 at noon, B1 at 3 PM and R1 at 5 PM in America/Los_Angeles. No new long form. R1 uses announcements, effects and a finish sample without music. Existing releases from another publisher protect the whole date. Review pending claims and failed jobs in Studio before retrying. Never clear receipts to force an upload.

## Battle standard · V19

The 3 PM slot generates new B1 Battle Shorts with `revision: "V19"` in the run result and `plan.config.ruleset` in metadata. B1 filenames, internal fighter IDs, receipt ownership and slot tags stay compatible with the existing scheduler. Previously claimed and scheduled videos stay in place.

- Use the 54-fighter Arsenal manifest, two different fighters, equal HP and standard size. The light portrait renderer uses the simple pixel presentation, physical weapon contacts, individual scaling values, 16 passive kits and 38 rechargeable ultimates. A fighter with an ultimate must use it. Passive fighters remain eligible.
- Select 16.25–35.5 seconds of action plus the 95-frame finish hold. Require a hit in the first 230 simulation ticks, gaps of at most three seconds between hits, at least four lead changes, a reversal in the last quarter and at most 20% HP left. If no match passes the search, leave the slot open for the existing retry.
- Colosseum calls both names and “Pick your winner” over ducked effects. The local name bank needs no voice API. Decoded AAC must pass all four spoken cue checks. Output is 1080 by 1920 at 60 fps with stereo AAC. Paper retains the internal ID Fold.

When updating the publishing checkout, keep the wrapper, the lock and both receipt paths intact. Stage the reviewed main commit separately and run the two offline checks above before switching an idle wrapper. Confirm the Battle revision in a dry run. Use the existing owner inventory check under the lock. Keep pending claims for reconciliation and do not upload rehearsal files.

## Racer standard · R1-phases

Keep the same two R1 slots, ownership keys, receipt root and collision checks. The new revision is visible in dry runs. The course selector requires both upgrades for every phase racer, separation from the call and finish, and the existing close finish. Replays made from older URLs still load the original setup but can finish differently. Battle stays on V19.

Run `node scripts/shorts/check-phases.mjs` in addition to the offline checks above. It verifies course replays, mirrored launches and rejection of incomplete calls. Racer uses pinned Pit Lane samples for each name, versus and the closing prompt. A missing or changed sample or failed decoded voice check stops the encode. Only pairings with both names recorded are eligible. The site keeps existing complete calls for other matchups.
