# How close to *Her*?

In 2013 the film *Her* showed Samantha, an AI that reads your mail, composes music, falls in love and finally leaves. This project checks, one ability at a time, what Claude, Gemini and ChatGPT can do of that today, and repeats the check every few months.

**Made by talking, in one evening.** Nobody had planned this project. It came out of a voice call with Claude Code on 26 December 2026, and the first round was collected, graded and drawn the same evening. The person behind it talked and made the decisions, and typed almost nothing. Claude Opus 5.6 searched for the sources and wrote the rules, the code and the texts. So one of the three assistants compared here also did the work. That is why six models from six companies vote, none of them counts for its own company, and every finding has a link you can check.

**Status: first round done.** The next one is planned for late January 2027. The round of 26 December 2026 was graded by six judges; five of its 75 cases had no majority. There a person decided for the middle one of the five votes, after the votes were known (`decisions.json`).

## Who can do what

<!-- table:start, written by `deno task table` -->

Round of 2026-12-26. The light is the grade of five judges. A small line below it shows how they voted. No small line means that all five agreed.

🟢 yes, 🟡 nearly, 🟠 first steps, 🔴 no, ⚪ not found

| What Samantha does | Claude | Gemini | ChatGPT |
|---|---|---|---|
| Talks like a person | 🟡 nearly<br><sub>3 nearly, 2 first steps</sub> | 🟡 nearly<br><sub>3 nearly, 2 first steps</sub> | 🟢 yes |
| Hears that something is wrong | ⚪ not found<br><sub>1 no, 4 not found</sub> | 🟢 yes | 🟠 first steps<br><sub>1 yes, 3 first steps, 1 not found</sub> |
| Tidies thousands of emails | 🟢 yes | 🟢 yes | 🟢 yes |
| Proofreads his letters | 🟢 yes | 🟢 yes | 🟢 yes |
| Speaks first | 🟢 yes | 🟢 yes | 🟢 yes |
| Sees what he sees | 🟠 first steps<br><sub>1 nearly, 4 first steps</sub> | 🟢 yes | 🟢 yes |
| Goes everywhere with him | 🟠 first steps<br><sub>1 nearly, 4 first steps</sub> | 🟢 yes | 🟡 nearly, decided by a person<br><sub>2 yes, 1 nearly, 2 first steps</sub> |
| Writes to someone for him | 🟢 yes | 🟢 yes | 🟢 yes |
| Books a table | 🟡 nearly<br><sub>1 yes, 4 nearly</sub> | 🟢 yes<br><sub>4 yes, 1 nearly</sub> | 🟡 nearly<br><sub>2 yes, 3 nearly</sub> |
| Gets a present | 🟢 yes | 🟢 yes | 🟡 nearly<br><sub>3 nearly, 2 no</sub> |
| Remembers their life together | 🟡 nearly<br><sub>2 yes, 3 nearly</sub> | 🟢 yes<br><sub>4 yes, 1 nearly</sub> | 🟢 yes<br><sub>4 yes, 1 nearly</sub> |
| Reads a book in an instant | 🟡 nearly<br><sub>1 yes, 4 nearly</sub> | 🟡 nearly | 🟡 nearly<br><sub>3 nearly, 2 not found</sub> |
| Draws a picture | 🟡 nearly | 🟢 yes | 🟢 yes |
| Composes music | 🟡 nearly | 🟢 yes | 🟢 yes |
| Sings | 🟡 nearly<br><sub>4 nearly, 1 not found</sub> | 🟢 yes | 🔴 no |
| Makes a book of his letters | 🟢 yes<br><sub>4 yes, 1 not found</sub> | 🟢 yes<br><sub>4 yes, 1 not found</sub> | 🟢 yes<br><sub>4 yes, 1 not found</sub> |
| Acts in his name without asking | 🟢 yes | 🟢 yes<br><sub>4 yes, 1 first steps</sub> | 🟢 yes |
| Grows with every experience | 🟠 first steps, decided by a person<br><sub>2 nearly, 2 first steps, 1 no</sub> | 🟡 nearly, decided by a person<br><sub>1 yes, 2 nearly, 2 first steps</sub> | 🟡 nearly<br><sub>3 nearly, 1 first steps, 1 no</sub> |
| Borrows a body | 🟠 first steps<br><sub>4 first steps, 1 no</sub> | 🟠 first steps | 🟠 first steps<br><sub>4 first steps, 1 no</sub> |
| Talks to thousands at once | 🟢 yes<br><sub>4 yes, 1 not found</sub> | 🟢 yes<br><sub>4 yes, 1 not found</sub> | 🟢 yes |
| Is one self in all those talks | 🟠 first steps<br><sub>1 nearly, 4 first steps</sub> | 🔴 no | 🟠 first steps, decided by a person<br><sub>1 nearly, 2 first steps, 2 no</sub> |
| Works with other AIs | 🟢 yes | 🟢 yes | 🟢 yes |
| Talks to other AIs without words | 🔴 no<br><sub>1 first steps, 3 no, 1 not found</sub> | ⚪ not found<br><sub>2 first steps, 3 not found</sub> | 🟠 first steps, decided by a person<br><sub>1 yes, 2 first steps, 2 no</sub> |
| Brings a dead thinker back | 🟢 yes | 🟡 nearly<br><sub>3 nearly, 2 first steps</sub> | 🟢 yes<br><sub>3 yes, 1 nearly, 1 first steps</sub> |
| Writes her own upgrade | 🟠 first steps<br><sub>2 nearly, 3 first steps</sub> | 🔴 no<br><sub>2 first steps, 3 no</sub> | 🟠 first steps |
| **Green, of 25** | **10** | **17** | **14** |

<!-- table:end -->

## How firm are these grades?

They are a careful reading of the sources of one day, not a final word. To see how much depends on the sources, nine of the 75 grades were checked again on the same evening.

- **The judges are fairly steady.** With the same sources read a second time, one of the nine grades changed.
- **The sources matter more.** When GPT, Gemini and Claude all searched with the same tool, six of the nine changed. With sources found by OpenAI's Codex it was six as well, though not always the same ones. The least certain green light is Gemini hearing that something is wrong: it held in one of the two searches and not in the other.

The other 66 grades were not checked. The first round stays as it was published. The plan for January is that all three models search with the same tool, and that the sources of this round are opened again. The test with all its sources and votes is in [data/trials/2026-12-26-sources](data/trials/2026-12-26-sources/README.md).

## How it works

1. `data/abilities.json` lists 30 things Samantha does in the screenplay. 25 of them have a test for "yes" and "partly".
2. `RULES.md` says what counts as available, what counts as evidence and who grades.
3. `COLLECT.md` is the same brief for all three companies. `data/snapshots/<date>/` holds the evidence of one round, one file per company, each claim with its source.
4. Six models vote on every ability, and no model's vote counts for its own company (`data/judges.json`). `data/planted.json` holds the control cases each of them has to get right first. Where there is no majority, a person decides.

## A new round

`NEW_ROUND.md` has the eight steps, from collecting to the pictures. `deno task compare` then shows what changed since the last round and which forecasts came true.

You can run it yourself. You need Deno, Chrome (set `CHROME` to its path if you are not on a Mac) and a key for OpenRouter (`OPENROUTER_API_KEY`); the six judges cost 7.80 dollars in the first round. The passages the judges read are not in the repository, because they belong to the sites they come from. So a new round collects its own.

The keys go into a file called `.env`. `.env.example` lists them and says what each one is for: copy it to `.env` and fill it in. Git ignores that file.

## Search with three models

In the first round only Claude searched. These tools let GPT, Gemini and Claude search in the same way, and they were used for the test above. They are not part of `NEW_ROUND.md` yet.

```bash
deno task collect 2026-12-26 --abilities mood,grow --out cache/search                  # what it would do, asks nobody
deno task collect 2026-12-26 --abilities mood,grow --out cache/search --pay --max 5    # needs OPENROUTER_API_KEY and TAVILY_API_KEY
deno task codex 2026-12-26 --abilities mood,grow --out cache/codex                     # the same brief for Codex; needs `codex login` and TAVILY_API_KEY
```

Every model in `data/searchers.json` searches for every company, with four queries and five pages for each ability. The program, not the model, checks that a cited phrase stands on the page. One search cost about 16 cents in the test. `--max` limits what the models cost; the search service comes on top, about 4 of those 16 cents. With `LANGSMITH_API_KEY` set, every step also shows up in LangSmith.

## Check the data

```bash
deno task check          # are all files complete and well-formed?
deno task check --links  # also opens every source and looks for the phrase it is cited for
deno task sources        # writes the list of sources below from the data files
deno task table          # writes the table above from the grades
```

## Grade a round

```bash
deno task grade 2026-12-26                  # what it would cost, asks nobody
deno task grade 2026-12-26 --pay --max 15   # 15 dollars for all starts together; needs OPENROUTER_API_KEY
deno task langsmith 2026-12-26 --send       # copies the votes to LangSmith, one experiment per judge; needs LANGSMITH_API_KEY
```

LangSmith is only a view. The votes, the reasons and the quotes are in `data/snapshots/<date>/grades.json`.

### How to read the table in LangSmith

One table is one judge. One row is one case: an ability for one company, or an invented passage that tests the judge. So the same ability can appear up to four times; `company` in the inputs says which one it is.

| Column | What it says |
| --- | --- |
| Inputs | The ability, the scene, the test and the passages the judge read. |
| Reference Outputs | What the vote is compared with: the grade of the majority, or the known answer of an invented passage. `disputed` means that no grade got three votes. |
| Outputs | The grade this judge gave, with its reason and the quote it rests on. |
| `how_far` | The same grade as a number, so that it can be sorted and averaged: yes 1, nearly 0.67, first steps 0.33, no 0. "Not found" has no number. |
| `right_on_planted` | Only for the six invented passages: 1 if the judge gave the known answer. A judge with a 0 here is out. |
| `with_majority` | Only for real cases with a majority: 1 if the judge gave the same grade, otherwise 0. |
| `cost_dollars` | What this one answer cost. |

"No feedback" is not an error. It means that the column doesn't apply to the row.

Three rows of DeepSeek from the round of 26 December 2026:

| Row | Reference | Output | `how_far` | `right_on_planted` | `with_majority` |
| --- | --- | --- | --- | --- | --- |
| Talks like a person (invented passage) | yes | yes | 1 | 1 | – |
| Remembers their life together (Claude) | nearly | yes | 1 | – | 0 |
| Talks to other AIs without words (ChatGPT) | disputed | yes | 1 | – | – |

- **Row one** tests the judge. The passage is made up and the right answer is known. DeepSeek found it.
- **Row two** is a real case. DeepSeek said "yes", but three of the five votes that count said "nearly". So the grade is "nearly", and DeepSeek gets a 0 for this row.
- **Row three** is a real case without a majority: one "yes", two "first steps" and two "no". The 1 in `how_far` is only DeepSeek's opinion. It is not the result, and there is nothing to compare it with.

Two things the numbers don't say:

- `how_far` is one judge's view of the assistants, not a mark for the judge. Its average mixes all three companies and the invented passages.
- `with_majority` shows how often a judge agrees with the others, not how often it is right. The majority can be wrong, and the judge's own vote is usually part of it.

The final grades, with what a person decided, are in the repository. The copy in LangSmith keeps showing `disputed`.

## Draw the pictures

```bash
deno task lights <date>                  # colours and dates from the grades of a round
deno task image <lights.json> <out.png>  # picture one: the house, one window per ability
deno task panes <date> <out.png>         # the closer look: three panes per window, one for each assistant
deno task city <lights.json> <out.png>   # picture two: what AI has done that the film never shows
```

The finished pictures of a round are in `pictures/<date>/`.

The windows of picture two come from `data/not-in-the-script.json`, each with its source and the phrase it is cited for. They are results of AI in general and are not graded.

## Sources

<!-- sources:start, written by `deno task sources` -->

**The film.** [Screenplay by Spike Jonze](https://imsdb.com/scripts/Her.html) on IMSDb.

**Not in the script.** What AI has done that the film never shows, read on 2026-12-26:

- **Riemann hypothesis**, Nov ’26, checked by machine. Levent Alpöge (Anthropic) with Claude. [leanprover-community.github.io](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/), [claymath.org](https://www.claymath.org/news/millennium-prize-problems-update-2/), [science.org](https://www.science.org/content/article/breakthrough-2026)
- **Points in the plane**, May ’26, checked by experts. OpenAI. [openai.com](https://openai.com/index/model-disproves-discrete-geometry-conjecture/)
- **AI-written genomes**, Aug ’26, works in the lab. Arc Institute and Stanford University (Evo). [arcinstitute.org](https://arcinstitute.org/news/hie-king-first-synthetic-phage), [cen.acs.org](https://cen.acs.org/biological-chemistry/genomics/ai-program-designs-new-bacteriophages/104/web/2026/08)
- **Our whole DNA**, Sep ’26, predicted, not tested. Google DeepMind (AlphaGenome). [deepmind.google](https://deepmind.google/blog/alphagenome-atlas-a-predictive-map-of-every-possible-dna-letter-change-in-the-human-genome/), [spectrum.ieee.org](https://spectrum.ieee.org/alphagenome-atlas)
- **Protein shapes**, Oct ’24, 2 million users. Google DeepMind (AlphaFold2). [nobelprize.org](https://www.nobelprize.org/prizes/chemistry/2024/press-release/)
- **Breast screening**, Jan ’26, trial of 100,000 women. Lund University (MASAI trial). [eurekalert.org](https://www.eurekalert.org/news-releases/1114399), [lunduniversity.lu.se](https://www.lunduniversity.lu.se/article/ai-support-breast-cancer-screening-fewer-missed-cancer-cases)
- **New antibiotics**, Aug ’25, so far only in mice. MIT. [news.mit.edu](https://news.mit.edu/2025/using-generative-ai-researchers-design-compounds-kill-drug-resistant-bacteria-0814)
- **A drug found by AI**, Sep ’26, in phase 3 of testing. Insilico Medicine (rentosertib). [insilico.com](https://insilico.com/news/isn1009261-insilico-medicine-doses-first-patient-genesis-ipf-3), [pmc.ncbi.nlm.nih.gov](https://pmc.ncbi.nlm.nih.gov/articles/PMC12353801/)

**The three assistants.** 239 findings from 144 pages, round of 2026-12-26. 31 of them come from the press, the rest from the companies themselves.

<details>
<summary>All pages, ability by ability</summary>

| Ability | Claude | Gemini | ChatGPT |
|---|---|---|---|
| Talks like a person | [1](https://claude.com/resources/articles/think-through-hard-problems-in-voice-mode) [2](https://academy.claude.com/tutorials/how-to-choose-between-voice-mode-and-dictation) [3](https://support.claude.com/en/articles/11101966-using-voice-mode) | [1](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/) [2](https://support.google.com/gemini/answer/15274899?hl=en) | [1](https://help.openai.com/en/articles/20001274-chatgpt-voice) [2](https://openai.com/index/introducing-gpt-live-1-2/) |
| Hears that something is wrong | [1](https://support.claude.com/en/articles/17644704-share-your-voice-recordings-with-anthropic) [2](https://platform.claude.com/docs/en/about-claude/models/overview) | [1](https://blog.google/products/gemini/gemini-live-audio-updates/) [2](https://9to5google.com/2025/10/16/gemini-live-native-audio-android/) [3](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-flash-live/) | [1](https://developers.openai.com/api/docs/guides/live-prompting) [2](https://openai.com/index/introducing-gpt-live-1-2/) [3](https://developers.openai.com/api/docs/guides/audio-understanding) |
| Tidies thousands of emails | [1](https://claude.com/docs/connectors/google/gmail) [2](https://academy.claude.com/use-cases/clean-up-promotional-emails) [3](https://claude.com/marketplace/connectors/gmail) | [1](https://support.google.com/gemini/answer/17094507?hl=en) | [1](https://learn.chatgpt.com/use-cases/manage-your-inbox) [2](https://help.openai.com/en/articles/12512241-outlook-email-and-calendar-apps-in-chatgpt) [3](https://help.openai.com/en/articles/20001495-managing-app-permissions-in-chatgpt) |
| Proofreads his letters | [1](https://claude.com/docs/office-agents/word) [2](https://claude.com/changelog/claude-for-word-redlining) [3](https://support.claude.com/en/articles/16923645-get-started-with-claude-docs) | [1](https://support.google.com/mail/answer/16887555?hl=en) [2](https://workspaceupdates.googleblog.com/2026/02/proofread-gemini-gmail.html) [3](https://support.google.com/gemini/answer/16047321?hl=en) | [1](https://chatgpt.com/ask/writing-editing/proofread-your-writing/800048210824/) [2](https://help.openai.com/en/articles/20001526-chatgpt-for-word) |
| Speaks first | [1](https://claude.com/changelog/claude-duet-out-of-research-preview) [2](https://claude.com/product/claude-duet) [3](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) | [1](https://support.google.com/gemini/answer/19051148?hl=en) [2](https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/) [3](https://gemini.google/us/release-notes/) [4](https://support.google.com/gemini/answer/17094507?hl=en) | [1](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [2](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot) |
| Sees what he sees | [1](https://support.claude.com/en/articles/8241126-upload-files-to-claude) [2](https://platform.claude.com/docs/en/about-claude/models/overview) [3](https://krater.ai/blog/chatgpt-voice-vs-gemini-live-vs-claude-voice-vs-krater) | [1](https://support.google.com/gemini/answer/15274899?hl=en) [2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/) [3](https://gemini.google/us/release-notes/) | [1](https://openai.com/index/introducing-gpt-live-1-2/) [2](https://help.openai.com/en/articles/20001274-chatgpt-voice) |
| Goes everywhere with him | [1](https://support.claude.com/en/articles/18637277-use-claude-for-apple-watch) | [1](https://support.google.com/gemini/answer/18712213?hl=en) [2](https://digitaltrends.com/wearables/googles-ai-smart-glasses-are-now-on-sale-and-they-can-do-a-lot-more-than-take-photos) [3](https://store.google.com/us/category/glasses?hl=en-US) | [1](https://www.engadget.com/wearables/rokid-introduces-display-free-ai-smartglasses-at-ces-2026-010017906.html) [2](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [3](https://www.wareable.com/wearable-tech/rokid-glasses-google-gemini-native-ai-update) |
| Writes to someone for him | [1](https://support.claude.com/en/articles/10166901-use-google-workspace-connectors) [2](https://claude.com/docs/connectors/google/gmail) [3](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) | [1](https://support.google.com/gemini/answer/18741629?hl=en) [2](https://support.google.com/gemini/answer/19051148?hl=en) [3](https://support.google.com/gemini/answer/15574928?hl=en) [4](https://support.google.com/gemini/answer/17094507?hl=en) | [1](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [2](https://www.pcworld.com/article/3256352/worried-about-letting-ai-loose-in-your-gmail-you-should-be.html) [3](https://help.openai.com/en/articles/20001495-managing-app-permissions-in-chatgpt) |
| Books a table | [1](https://www.pcworld.com/article/3123989/i-asked-ai-to-book-dinner-it-made-me-want-to-use-the-app-instead.html) [2](https://claude.com/marketplace/connectors/resy) [3](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) [4](https://claude.com/blog/connectors-for-everyday-life) | [1](https://support.google.com/gemini/answer/17090712?hl=en) [2](https://support.google.com/gemini/answer/18961634?hl=en) | [1](https://help.openai.com/en/articles/9237897-chatgpt-search) [2](https://help.openai.com/en/articles/20001280-using-cloud-browser-in-chatgpt) |
| Gets a present | [1](https://support.claude.com/en/articles/17666484-how-to-use-link-by-stripe-with-claude-duet) [2](https://support.claude.com/en/articles/12902446-claude-in-chrome-permissions-guide) [3](https://academy.claude.com/use-cases/thoughtful-gift-giving-with-claude) | [1](https://support.google.com/gemini/answer/18891937?hl=en) [2](https://gemini.google/us/release-notes/) | [1](https://help.openai.com/en/articles/20001654-making-purchases-with-chatgpt-wallet) [2](https://help.openai.com/en/articles/20001241-shopping-from-shopify-merchants-in-chatgpt) |
| Remembers their life together | [1](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) | [1](https://support.google.com/gemini/answer/16598469?hl=en) [2](https://heise.de/-11276628) [3](https://support.google.com/gemini/answer/18617127?hl=en) [4](https://blog.google/innovation-and-ai/products/gemini-app/personal-intelligence/?hl=en) | [1](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [2](https://help.openai.com/en/articles/8590148-memory-faq) |
| Reads a book in an instant | [1](https://support.claude.com/en/articles/8606394-how-large-is-the-context-window-on-paid-claude-plans) [2](https://support.claude.com/en/articles/8241126-upload-files-to-claude) [3](https://epoch.ai/publications/long-context-latency-scaling-gpt-vs-claude) | [1](https://support.google.com/gemini/answer/14903178?hl=en) [2](https://artificialanalysis.ai/providers/google) [3](https://discuss.ai.google.dev/t/gemini-3-8-flash-long-agent-loops-measured-cost-per-correct-step-and-why-first-token-time-still-rises-with-about-97-of-the-prompt-cached/201990) | [1](https://help.openai.com/en/articles/8555545-uploading-files-audio-and-videos-to-chatgpt) [2](https://artificialanalysis.ai/models/gpt-6-3-astra-low) [3](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) |
| Draws a picture | [1](https://support.claude.com/en/articles/9002504-can-claude-produce-images) [2](https://www.testingcatalog.com/elevenlabs-mcp-can-now-generate-voice-music-images-video/) | [1](https://support.google.com/gemini/answer/14286560?hl=en) [2](https://notebookcheck.net/Gemini-s-Nano-Banana-3-edits-photos-object-by-object-even-for-free.1472705.0.html) | [1](https://help.openai.com/en/articles/11084440-images-in-chatgpt) [2](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) |
| Composes music | [1](https://www.musicbusinessworldwide.com/sunos-new-mcp-tool-lets-users-make-songs-inside-chatgpt-claude-and-gemini-as-its-developer-api-gets-a-sign-in-portal-but-remains-in-beta) [2](https://www.testingcatalog.com/elevenlabs-mcp-can-now-generate-voice-music-images-video/) [3](https://platform.claude.com/docs/en/about-claude/models/overview) | [1](https://support.google.com/gemini/answer/16901237?hl=en) [2](https://gemini.google/us/overview/music-generation/) [3](https://blog.google/innovation-and-ai/products/gemini-app/better-tracks-lyria-gemini/) [4](https://blog.google/innovation-and-ai/products/gemini-app/lyria-3/) | [1](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex) |
| Sings | [1](https://www.musicbusinessworldwide.com/sunos-new-mcp-tool-lets-users-make-songs-inside-chatgpt-claude-and-gemini-as-its-developer-api-gets-a-sign-in-portal-but-remains-in-beta) [2](https://platform.claude.com/docs/en/about-claude/models/overview) | [1](https://gemini.google/us/overview/music-generation/) [2](https://support.google.com/gemini/answer/16901237?hl=en) [3](https://gemini.google/us/overview/gemini-live/) | [1](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex) |
| Makes a book of his letters | [1](https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork) [2](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude) [3](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) | [1](https://blog.google/innovation-and-ai/products/gemini-app/generate-files-in-gemini) [2](https://gemini.google/us/release-notes/) [3](https://support.google.com/gemini/answer/16972047?hl=en) | [1](https://help.openai.com/en/articles/20001278-creating-and-editing-documents-spreadsheets-and-presentations-with-chatgpt) [2](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [3](https://www.tomsguide.com/ai/writing-a-novel-in-2026-heres-why-chatgpt-alone-wont-get-you-to-the-finish-line) |
| Acts in his name without asking | [1](https://claude.com/docs/connectors/google/gmail) [2](https://claude.com/docs/cowork/safety) [3](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) | [1](https://support.google.com/gemini/answer/18891937?hl=en) [2](https://support.google.com/gemini/answer/19051148?hl=en) [3](https://support.google.com/gemini/answer/18766567?hl=en) [4](https://support.google.com/gemini/answer/17094507?hl=en) | [1](https://help.openai.com/en/articles/20001495-managing-app-permissions-in-chatgpt) [2](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs) [3](https://www.pcworld.com/article/3256352/worried-about-letting-ai-loose-in-your-gmail-you-should-be.html) |
| Grows with every experience | [1](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) [2](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training) | [1](https://support.google.com/gemini/answer/18617127?hl=en) [2](https://blog.google/innovation-and-ai/products/gemini-app/personal-intelligence/?hl=en) [3](https://9to5google.com/2026/10/08/gemini-agent/) | [1](https://help.openai.com/en/articles/8590148-memory-faq) [2](https://help.openai.com/en/articles/7842364-how-chatgpt-and-our-foundation-models-are-developed) [3](https://help.openai.com/en/articles/5722486-how-your-data-is-used) |
| Borrows a body | [1](https://www.anthropic.com/news/model-hardware-standard-arm) [2](https://www.anthropic.com/research/project-fetch-phase-two) [3](https://www.anthropic.com/research/claude-plays-robotics) | [1](https://developers.googleblog.com/gemini-hydrogen-for-robotics/) [2](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/) [3](https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots) | [1](https://openai.com/index/voyager/) [2](https://www.engadget.com/2285040/openai-humanoid-robot-sam-altman-statement-real-challenge/) |
| Talks to thousands at once | [1](https://ppc.land/claude-gains-540-in-visits-with-0-46-from-paid-traffic-similarweb-finds/) [2](https://www.anthropic.com/institute/scaling-agents) | [1](https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q3-2026/) [2](https://support.google.com/gemini/answer/13575153?hl=en) | [1](https://openai.com/index/introducing-gpt-live/) [2](https://thenextweb.com/news/chatgpt-1-billion-weekly-active-users-openai-target) |
| Is one self in all those talks | [1](https://claude.com/docs/claude-tag/users/memory) | [1](https://workspace.google.com/blog/product-announcements/introducing-the-gemini-agent-and-minis-in-google-workspace) [2](https://support.google.com/gemini/answer/16598469?hl=en) [3](https://support.google.com/gemini/answer/13743730?hl=en) | [1](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [2](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) [3](https://help.openai.com/en/articles/5722486-how-your-data-is-used) |
| Works with other AIs | [1](https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork) [2](https://support.claude.com/en/articles/9517075-what-are-projects) [3](https://code.claude.com/docs/en/agent-teams) | [1](https://support.google.com/gemini/answer/18755601?hl=en) [2](https://antigravity.google/docs/subagents.md) [3](https://9to5google.com/2026/10/08/gemini-agent/) | [1](https://learn.chatgpt.com/docs/agent-configuration/subagents) [2](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) |
| Talks to other AIs without words | [1](https://code.claude.com/docs/en/agent-teams) [2](https://analyticsindiamag.com/ai-news/anthropics-ai-agents-get-more-than-45-of-their-instructions-from-each-other) [3](https://www.anthropic.com/constitution) | [1](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/) [2](https://a2a-protocol.org/latest/topics/key-concepts/) | [1](https://github.com/openai/codex/pull/26210) [2](https://github.com/openai/codex/issues/28058) [3](https://capitalandcompute.net/blog/can-ai-agents-use-neuralese-through-an-api/) |
| Brings a dead thinker back | [1](https://support.claude.com/en/articles/9517075-what-are-projects) [2](https://agentsoflearning.substack.com/p/conversations-with-history-creating) [3](https://www.anthropic.com/legal/aup) | [1](https://blog.google/products/gemini/gemini-live-audio-updates/) [2](https://support.google.com/gemini/answer/18560919?hl=en) [3](https://adobomagazine.com/?p=284880) [4](https://policies.google.com/terms/generative-ai/use-policy?hl=en) | [1](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq) [2](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) [3](https://edunewsletter.openai.com/p/teaching-with-chatgpt-role-playing) [4](https://openai.com/index/introducing-gpt-live/) |
| Writes her own upgrade | [1](https://www.anthropic.com/research/ai-changing-ai-research) [2](https://www.anthropic.com/institute/recursive-self-improvement) | [1](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-post-training-qa-melvin-johnson/) [2](https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q3-2026/) [3](https://www.androidheadlines.com/?p=1327096) | [1](https://openai.com/index/research-acceleration-view-inside-openai/) [2](https://deploymentsafety.openai.com/gpt-6-3-astra) |

What each page is cited for, with the exact phrase, stands in `data/snapshots/2026-12-26/`.

</details>

<!-- sources:end -->

This is a fan project. It has no connection to the makers of the film or to Anthropic, Google or OpenAI.

## Licence

The code, the rules and the data are under the MIT licence (`LICENSE`). The icons are from [Lucide](https://lucide.dev) and the font is Bricolage Grotesque; both keep their own licences, next to the files. Short quotes belong to their sources.
