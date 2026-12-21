# How big should Hola’s vocabulary be?

Aim for **1,000 high-utility entries** as the first core, with **500** as a checkpoint. If a learner wants broader everyday coverage, build toward **3,000**. Count meanings and useful expressions once, even when they appear in several topics or have regional synonyms. Hola now includes 1,000 distinct primary answers across 25 collections. We retained the original 173 and selected 827 additional words and expressions using the priorities below. The count includes expressions and multiple meanings, so the coverage figures for ranked headwords cannot be applied directly to these cards.

## What would 500 words buy?

In the [ranked list of 500 Spanish forms](spanish-top-500.csv), the top 500 account for **68.8%** of all counted word occurrences in one subtitle dataset. The first ten are *de, que, no, a, la, el, y, es, en, lo*. These short words recur often. A learner can recognize most of the words in *No tengo la llave* yet miss what the speaker lacks if *llave* is unfamiliar. Vocabulary coverage alone cannot predict how much a learner understands.

| Most frequent written forms | Share of word occurrences in subtitles |
| ---: | ---: |
| 100 | 50.86% |
| 500 | 68.80% |
| 1,000 | 75.10% |
| 1,805 | First rank to reach 80% |
| 2,000 | 80.82% |
| 3,000 | 83.95% |
| 5,000 | 87.56% |
| 10,000 | 91.76% |

A **headword** count groups forms such as *soy*, *es* and *era* under *ser*. [Mark Davies, Vocabulary Range and Text Coverage, Table 3](https://www.lingref.com/cpp/hls/7/paper1091.pdf#page=4) reports the following figures for frequent lemmas in a different corpus of Spanish.

| Headwords | Speech | Fiction | Nonfiction |
| ---: | ---: | ---: | ---: |
| 1,000 | 87.8% | 79.6% | 76.0% |
| 3,000 | 94.0% | 89.6% | 88.2% |

These figures assume recognition of inflected forms. Being able to translate an infinitive in Hola does not guarantee that a learner will recognize its past tense in fast speech. Subtitle dialogue is scripted, spans varieties of Spanish and includes names and transcription artifacts. Neither dataset directly measures comprehension or a learner’s mastery.

## Which words first?

Start with gaps in the core before expanding specialist topics. Use frequency as a shortlist and keep prompts answerable with a single word or a short expression.

| Priority | Examples to check against the catalog | How to teach them |
| --- | --- | --- |
| Everyday verbs | ser, estar, haber (hay), tener, hacer, ir, venir, poder, querer, decir, saber, ver, dar, poner, llegar, necesitar, buscar, encontrar, llevar, dejar | Separate senses with short cues, such as “to be” with “location” or “identity”. Highlight useful irregular forms in feedback. |
| Questions and connections | qué, quién, dónde, cuándo, cómo, cuánto, por qué, porque, pero, si, también, tampoco, con, sin, para, por | Include a sense cue where an English equivalent is ambiguous. Keep question words distinct from connectors. |
| Time, place and quantity | ahora, antes, después, todavía, ya, siempre, nunca, aquí, allí, cerca, lejos, más, menos, mucho, poco, todo, nada, algo | Pair opposites during selection and test them individually. |
| Practical nouns and adjectives | el tiempo, el día, la hora, la gente, el trabajo, el dinero, la tienda, la llave, el problema, la ayuda, bueno, malo, grande, pequeño, fácil, difícil, caro, barato | Balance errands, directions, people, health and work. Keep noun articles and regional equivalents together. |
| Short expressions | por favor, gracias, de nada, perdón, lo siento, a veces, claro que sí, hasta luego | Include expressions as units even when a single-word ranking misses them. |

The frequency list includes forms such as *me*, *se* and *lo* that can have many English equivalents. Avoid forcing a single translation for these without a cue. Retain useful concrete items even if they fall outside the top 500.

## Data and reproducibility

The CSV adapts [Hermit Dave’s FrequencyWords Spanish 2018 data](https://github.com/hermitdave/FrequencyWords/tree/master/content/2018/es), based on OpenSubtitles. The [source repository](https://github.com/hermitdave/FrequencyWords) credits OpenSubtitles and OPUS. The derived CSV is distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Use the complete `es_full.txt` in source order. Keep entries with a positive count and a form matching `/^[a-záéíóúñü]+$/iu`. Preserve accents and inflected spellings. Sum the retained counts for the denominator (421,688,391). For each rank divide its running sum by that denominator and multiply by 100. The first 500 contribute 290,140,755 occurrences. The CSV adds ranks and cumulative percentages rounded to four decimal places, and retains those first 500 rows. It is research material outside the app bundle.
