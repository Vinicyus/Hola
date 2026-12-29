# Hola

Practice short Spanish words and expressions with English prompts. Hola is a mobile-first Angular PWA with 1,000 illustrated vocabulary cards, pronunciation from Spain, regional alternatives, offline play and browser-local progress. It requires no account, API key or backend.

## Run locally

Use Node 26 and npm on Windows. From this directory in PowerShell run `npm.cmd ci`, then `npm.cmd start`. Open http://localhost:4201/. The development server disables the service worker.

## Production preview and tests

```powershell
npm.cmd test -- --watch=false
npm.cmd run build
npm.cmd run preview
```

Open http://127.0.0.1:4301/. Wait for **Ready offline**. You can now disconnect, reload and practice. Use your browser's install or Add to Home Screen option where supported. Close all Hola tabs after a new build is cached and reopen to use it.

With the preview running, run `npm.cmd run smoke` in a second terminal. It uses installed Chrome in disposable profiles at phone and desktop sizes. Screenshots go into the ignored `tmp` folder. Stop the preview with Ctrl+C.

For hosting, serve the complete `dist/hola/browser` directory over HTTPS at the root of its own origin. Fall back to index.html on app routes and allow the service worker and manifest files to revalidate. Use the npm build script to generate the offline file list.

## Practice

Start **Free practice** for an unlimited mix of up to 20 words per round by default. In **Settings → Practice → Words per round**, choose any whole number from 1 to 100. New rounds across all practice modes use this limit and stop when eligible words run out. Changing the limit preserves the size of any paused round. Choose All words, Seen or Unseen. For a topic, pick one of 25 topics under **Collections** and choose a level. Another round repeats your selection. Neither mode has a daily limit.

Type a word or short expression with the article requested. Press Enter to check and Enter again to advance. After grading, see the primary answer with its grammar, example and speaker button, then any other accepted translations. For “the mobile phone”, both “el móvil” and “el celular” work. Settings controls accent grading, sound effects and automatic pronunciation separately. Pronunciation works offline once the app says **Ready offline**.

In Settings, turn on **Night mode** for a dark theme. The setting is saved with your progress.

Choose **Hide word** at the top of a card to skip a word in mixed rounds. Use **Hidden words** on the home screen to restore it. Hidden cards stay available in collections only. Restoring one resumes its schedule and queue eligibility. Backups include this list.

**Weakness training** prioritizes recent difficulty and rotates through untrained weaknesses before repeating cards today. A wrong answer, hint or reveal takes three later practice days with unaided correct answers to clear. A single accent correction takes two. Repeating a word today cannot erase today's miss.

**Spaced repetition** reviews due cards across all topics and introduces up to 10 new cards per day by default. Choose 0–100 in Settings → Spaced repetition → New words per day. Zero means due reviews only. Use Add to Review during other practice to prioritize an unscheduled card after a ten-minute wait. Due words come first, followed by queued, previously practiced and unseen words. Pause to return later.

## Protect your progress

Open the gear and choose **Download JSON**. Save the file outside the browser. On the destination choose **Restore backup**, compare the counts and confirm replacement. This works offline. Restore replaces all local progress, including unfinished sessions. Keep a copy of the old data if needed.

Progress belongs to one browser profile and origin. The development server, production preview and any deployed site have separate data. Clearing site data can remove both progress and offline assets. Use one active tab when practicing. On a save warning, download a backup before reloading.

- [Learning rules and content](docs/product.md)
- [Architecture, storage and offline behavior](docs/architecture.md)
- [Vocabulary research and ranked top 500](docs/vocabulary-research.md)
- [Roadmap](docs/roadmap.md)
- [Original design and scheduler trial](MVP.md)
