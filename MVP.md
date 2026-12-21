# Hola · MVP proposal

21 December 2026 · Design and feasibility review

Help one learner pick up useful words and short expressions as used in Spain and remember them through quick English-to-Spanish checks. Keep the whole translation target visible at a glance. Sentences appear only as examples after answering.

## What the learner sees

| Translate this | Separate cue, only when useful | Expected answer |
| --- | --- | --- |
| the bag | shopping | la bolsa |
| the computer | | el ordenador |
| nine | | nueve |
| the head | body | la cabeza |
| the hands | | las manos |
| love | noun · include article | el amor |
| the station | transport | la estación |
| by the way | | por cierto |

Use one word, a noun with its article or a conventional expression learned as a unit. Show any cue as a small label outside the text to translate. Prefer a clearer target over a long explanation. Keep grammatical number aligned. “The stations” requires “las estaciones”. Teach one useful form per sense initially and show the other forms in feedback. If singular and plural ever become separate exercises, give them distinct card IDs.

## Choosing vocabulary

Start with 40 unique cards in two overlapping collections. This gives the learner a useful mixed set and a focused topic with enough depth to try a second level. Replace the earlier equal quotas across five topics.

| Collection | Selection | Examples |
| --- | --- | --- |
| General | 30 Essentials, mixed across everyday topics and parts of speech | the bag, the computer, nine, the head, love, by the way |
| Body parts | 10 Essentials | the head, the hands, the eyes, the mouth |
| Body parts | 4 Advanced | the wrist, the ankle, the eyelid, the knuckle |

Share the four named Body parts Essentials with General. The counts above describe the proposed starter set. Check each sense, cue, accepted spelling, article, grammar note and example before release.

Each collection lists ordered card IDs grouped by level. General is a curated mix. A topic can have just Essentials, add Advanced for more specific vocabulary, or insert Intermediate when there is a useful middle group. Keep levels selectable without unlocking them. Level describes usefulness within a collection. FSRS tracks how hard the learner finds the individual card.

Selecting General and Body parts together yields one copy of “the head”. Answering it updates both collections' coverage, one global attempt history, one weakness score and one due date. Count distinct card IDs in combined totals. Changing collections never resets progress.

## The first session

- Home leads with **Review** or **Resume**, the number due and the remaining new allowance. Start with five General Essentials. A compact **New words from** control lets the learner switch to a topic and level. Remember that choice. It controls introductions only. When the selection runs out, offer another collection or level without silently introducing advanced words.
- Show one English prompt, an explicit instruction like “Include the definite article” or “Use the infinitive”, a text field, Check, Hint and Reveal. Provide keyboard-accessible á é í ó ú ü ñ keys that insert at the cursor. Disable autocorrect and spellcheck where supported.
- Enter checks a nonempty answer once. Keep the result, expected spelling, grammar, example with translation and next review visible. Announce feedback, move focus to Next and wait for a separate action. Keep the field and actions visible above the mobile keyboard.
- Show a short recap with the cards to revisit. Progress shows due now, new today, unaided accuracy over seven days, accent corrections, hints and reveals. Keep scheduled accuracy separate from extra attempts. Include assisted attempts in the denominator only.
- **Weakness Training** offers up to five distinct struggling cards. **Free Practice** lets the learner select collections and levels and focus on new or previously seen words, up to ten per round. A learner can study an unfamiliar word via Reveal. Offer **Add to Review** on feedback for unscheduled words. This saves a preference for the next available new slot, even if today's allowance is used up. Repeated taps never add duplicates.

## Content and grading

Use an immutable entry ID for a sense and an independent immutable card ID for each retrieval direction. Never derive either from spelling or array position. Keep translated prompt content with the catalog, separate from interface strings. A future Spanish-to-English card will point to the same entry with its own answers, history and due time.

```json
{
  "entry": {
    "id": "v001",
    "lemma": "estación",
    "locale": "es-ES",
    "partOfSpeech": "noun",
    "gender": "feminine",
    "article": "la",
    "plural": "estaciones",
    "example": { "es": "El tren sale de la estación.", "en": "The train leaves the station." }
  },
  "card": {
    "id": "c001",
    "entryId": "v001",
    "direction": "en-es",
    "prompt": { "en": "the station" },
    "cue": { "en": "transport" },
    "articleRule": "required-definite",
    "accepted": ["la estación"]
  }
}
```

Use definite articles on noun cards by default. Author the full accepted forms, including any alternatives. For other cards specify the expected form and whether an article belongs. Narrow ambiguous prompts before adding synonyms. Hint shows the first letter of the content word. Record hint use immediately so reopening the card preserves assistance.

Normalize Unicode to NFC, trim, collapse whitespace and lowercase both sides. Try **all** exact matches first. Only then compare after mapping á é í ó ú to a e i o u. Preserve ñ, ü, punctuation and all other distinctions. Never drop an article, use edit distance or infer an unlisted synonym.

| Input or action | Feedback | Scheduled grade |
| --- | --- | --- |
| ` LA   ESTACIÓN ` without help | Correct | Good |
| `la estacion` | Accent correction with the correct spelling | Again |
| `estación`, `el estación` or an unlisted alternative | Incorrect, explain the article if relevant | Again |
| `el ano` for `el año` | Incorrect, ñ is a distinct letter | Again |
| Exact after Hint | Correct with help | Again |
| Reveal | Revealed, show the full answer | Again |

Store the four outcomes (correct, accent correction, incorrect, revealed) and a separate hint flag. An accent correction never earns credit, even when the accent changes the meaning. A hint followed by Reveal counts as one attempt with both facts recorded. Reserve Good for exact, unaided recall. There is no self-rating screen.

## Review scheduling

Use [ts-fsrs](https://open-spaced-repetition.github.io/ts-fsrs/) 6.0.1 with the FSRS-7 model. Pin the library and store the configuration version. It adds one direct package and one transitive package, srs-kit 1.0.1. This buys per-card difficulty, memory stability and elapsed-time handling. An independent fixed ladder would be simpler but would treat a week-late success like an on-time one. Keep the library behind a pure TypeScript scheduling function. Initialize it once and pass in the card, grade and explicit time. Use the built-in weights without personal fitting.

```ts
const options = {
  version: 'FSRS-7',
  desiredRetention: 0.9,
  enableFuzz: false,
  enableShortTerm: true,
  learningSteps: ['10m'],
  relearningSteps: ['10m'],
  allowModelOverride: false,
} as const
```

In an isolated Node trial starting at 2026-01-01 12:00 UTC, the default first miss returned in one minute. The above settings gave these results.

| Sequence | Interval after last answer |
| --- | --- |
| First Good | 4.78 days |
| First Again, or a lapse on the first due review | 10 minutes |
| First Again, then Good when due | 1 day |
| First Good, then Good when due | 26.17 days |
| First Good, then Good seven days overdue | 35.16 days |

Independent runs matched. Restoring serialized dates produced the same next card and review log. Ten more consecutive misses kept the ten-minute interval. These are examples of scheduler behavior. The 90% target is a starting setting, with no measured retention claim for this learner.

### Work limits and extra practice

1. Use UTC instants for due times and local calendar dates for daily limits. Inject both into the rules. Offer up to **10 graded cards per review session** and **5 first scheduled attempts per local day** across sessions. Consume a new slot when the first scheduled answer or reveal is saved.
2. Pick the oldest eligible due time across all collections first, breaking ties by card ID. Recheck before each new prompt. Fill spare slots with eligible Add to Review choices in selection order, then unscheduled cards from the chosen collection and level in curated order. Remove a queued choice on its first saved scheduled attempt. With 12 due, serve ten, then the remaining two before any new cards in the next session. Never require waiting for a retry to finish a session.
3. Save each graded attempt once, including the feedback phase. Resume the current prompt or feedback after interruption. Recompute remaining work from persisted due times. Ending early never marks unseen prompts complete, clears due cards or refills the daily allowance.
4. Only first scheduled attempts and due reviews call FSRS. Extra practice records outcomes for weakness and statistics, leaves due times intact and uses no new slots. A free-practiced word still needs its first scheduled recall. After any extra exposure, wait at least ten minutes before scoring that card in Review. Keep it pending during the wait. Show the next available time. This prevents an immediate replay from earning a longer interval.
5. Avoid repeating a card within a round. A missed card stays scheduled for a later session. Store the last exposure even if the learner exits after seeing help.

## Weakness Training

Use a separate, testable ranking. Start with the worst outcome on each of the last four distinct practice days per card across modes. Multiple retries today cannot erase a miss or accumulate unlimited penalties.

- Assign 0 for unaided correct, 1 for an accent correction, 2 for a hint or wrong answer and 3 for a reveal. Use the highest applicable value.
- Weight those days by 8, 4, 2 and 1, newest first. Sum the products. Include scores of 4 or more. Break ties by most recent error and then card ID. Exclude unseen cards and show an empty state when none qualify.
- Two consecutive days with misses score 24, one fresh miss scores 16. A single reveal followed by three clean days falls from 24 to 12 to 6 to 3 and leaves the group. Inactivity alone gives no credit. Keep these starting weights easy to tune independently of FSRS.

## What to carry over from Atlas

| Read-only reference | Decision for Hola |
| --- | --- |
| `src/app/game.ts` and `game.spec.ts` | Keep pure transitions, answer locking, due-first selection and injected time. Atlas uses a 1/3/7/14/30/60-day ladder. Early hits preserve dates, but a miss in any mode resets the card to due today. A quick retry can advance it again. Separate the modes and cap introductions. |
| Weakness selection in `game.ts` | Lifetime accuracy keeps any past miss eligible forever and can hide a recent lapse behind many old hits. Use the recent-day ranking above. |
| `src/app/quiz.ts` and `store.ts` | Keep immediate saves, signals and visible storage warnings. Preserve feedback and unfinished work. Atlas discards the current round and keeps only aggregate per-place results plus limited round history. |
| `backup.ts` and `backup-panel.ts` | Keep a versioned file, validate before preview, compare progress and require confirmation. Commit replacement to storage before updating the screen. Compare attempt histories because an earlier due date can reflect a newer lapse. |
| `app.config.ts`, `app.ts`, `ngsw-config.json`, manifest and `tools/preview.mjs` | Keep the production-only Angular service worker, local assets, standalone manifest and production preview. Include every lazy route, scheduler chunk and the catalog in prefetch and offline checks. Worker activation alone cannot establish readiness. |

## Local data and delivery

- Use native IndexedDB for append-only attempts and transactional updates to card snapshots and the current session. This requires more code than Atlas's localStorage snapshot, but avoids rewriting the full review history after every answer. Keep Angular, browser storage and the clock outside the learning rules.
- Save stable attempt and card IDs, timestamp, local date, mode, outcome, hint flag, grade if scheduled, catalog and policy versions, complete scheduler state and review logs. Retain enough information to replay scheduled reviews under a future policy. Keep typed text out of long-term history. If saving fails, explain what is unsaved and preserve recoverable data.
- Export a versioned Hola JSON file offline including progress, history, daily counts, selected collection and level, queued introductions and resumable work. Validate product, schema, dates, unique IDs, catalog references including retired IDs and scheduler fields. Preview counts and warn about missing attempts. Confirm replacement without merging. A failed restore leaves current data intact. Clearing browser data requires a saved backup to recover progress.
- Hola has its own Git repository. On inspection it was empty. Node 26.15.1, npm 11.21.3, Git 2.30.0.windows.2, Chrome and Edge are present. Registry stable versions checked on 21 December were Angular 22.3.4 and CLI 22.3.2. Use TypeScript 6.0.x per [Angular compatibility](https://angular.dev/reference/versions). Recheck stable tags before scaffolding.
- Use standalone routes, signals, strict TypeScript and templates, mobile-first SCSS and Vitest. Group by catalog, learning, practice, progress and storage. Keep code local to Hola. Give dev and production preview separate origins from Atlas, for example ports 4201 and 4301, to avoid service worker collisions.

## Implementation sequence and release checks

1. Build the typed review loop with the catalog and pure rules. Test shared cards across collections, level selection, due work after switching topics, queued introductions under the daily cap, singular and plural forms, accepted variants, decomposed accents, ñ, articles, assistance, delayed reviews, day boundaries and duplicate submission.
2. Add durable sessions, both extra modes and progress. Test interrupted feedback, daily limits across reloads, cooldowns, weakness recovery, storage failures and backup round trips including malformed and future files.
3. Finish installation and prefetch. Run `npm.cmd test -- --watch=false` and `npm.cmd run build`. In `npm.cmd run preview`, check phone and desktop layouts, keyboard-only use and installation. Go offline, reload a deep link, open previously unvisited modes, grade work, restart and export/restore. Document setup, product rules, architecture and roadmap as they ship.

No product decision blocks implementation. Session limits, collection sizes, accent grading and weakness weights are proposed defaults. Consider illustrations as a future aid to understanding words. Keep the MVP text-only. Sentence translation is outside the product goal. Defer reverse recall, speech, AI grading, conjugation courses, accounts, automatic sync and bulk imports.
