# Orb Shorts

Run from the repository root with Node 22.12 or later, the locked arena dependencies, FFmpeg with libx264 and AAC, and ffprobe. The site and publisher share the duel painter, simulation modules, Racer effects and sound samples. The website build excludes the upload scripts.

Use the existing locked publisher process, persistent receipt directory and authenticated YouTube client. This entry point replaces the previous publisher invocation within that process. Do not run two publishers. Do not copy credentials or receipts into Git.

- Run `node scripts/shorts/check.mjs` for offline rotation, timezone and collision checks.
- Run `node scripts/shorts/sample-day.mjs` for three actual offline encodes against a fake YouTube client and an idempotent retry. Temporary movies remain in the printed directory.
- Run `node scripts/shorts/run.mjs --batch --dry-run` to plan offline.
- Run `node scripts/shorts/run.mjs --batch --check --date=YYYY-MM-DD` under the existing lock with YOUTUBE_OUTPUT_DIR set to inspect owner inventory without publishing.
- The installed wrapper alone runs `node scripts/shorts/run.mjs --batch --publish` on the current Pacific date. Pin ORB_SHORTS_RECEIPT_ROOT independently to the known absolute YOUTUBE_OUTPUT_DIR. Its arena subdirectory must already exist.

Daily releases are R1 at noon, B1 at 3 PM and R1 at 5 PM in America/Los_Angeles. No new long form. R1 uses announcements, effects and a finish sample without music. Existing releases from another publisher protect the whole date. Review pending claims and failed jobs in Studio before retrying. Never clear receipts to force an upload.
