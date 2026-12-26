# Do other sources change the grades?

A small test on the evening of the first round, 26 December 2026. In that round only Claude had searched for sources. So nine of the 75 grades, three abilities for three companies, were checked again with sources that others had found.

## How it was done

- **Old sources again.** The same six judges read the same passages a second time. This shows how much the grades move by themselves.
- **Shared search.** GPT 6.3 Astra, Gemini 4 Neon and Claude Opus 5.6 each searched for all three companies, with the same instructions, the same search service (Tavily) and the same limits. All their findings were put together, and nobody selected.
- **Codex.** OpenAI's Codex got the same instructions and used its own web search. Its findings were judged separately.

A finding only counted if a program found the cited phrase word for word on the page. Company and product names were masked as in the first round, and no judge counts for its own company. A grade needs three equal votes out of five; otherwise the middle vote decides.

The rule was fixed before the first search: the sources matter if at least two grades change, and at least two more than with the old sources.

## What came out

| Grade | Published | Old sources again | Shared search | Codex |
|---|---|---|---|---|
| Hears that something is wrong, Claude | not found | not found | **no** | not found |
| Hears that something is wrong, Gemini | yes | yes | **no** | yes |
| Hears that something is wrong, ChatGPT | first steps | first steps | **not found** | **no** |
| Grows with every experience, Claude | first steps | first steps | first steps | **nearly** |
| Grows with every experience, Gemini | nearly | nearly | **first steps** | **first steps** |
| Grows with every experience, ChatGPT | nearly | nearly | nearly | nearly |
| Talks to other AIs without words, Claude | no | **first steps** | no | **first steps** |
| Talks to other AIs without words, Gemini | not found | not found | **no** | **no** |
| Talks to other AIs without words, ChatGPT | first steps | first steps | **no** | **no** |

Bold means: different from the published grade. One grade changed with the old sources, six with the shared search and six with Codex. By the rule, the sources matter.

- **A clear vote is no protection.** All five judges had said "yes" to Gemini hearing that something is wrong. Pages from October 2025 say that the app reacts to the tone of voice. Pages from late 2026 say that this was taken out of the interface for developers. No page found says how the app behaves today.
- **A new search can also lose something.** Only 6 of the 22 old pages turned up again in the shared search. One grade of ChatGPT changed because the page that had carried it was not found again.

## What it doesn't show

- **Which sources are right.** The shared search and Codex lead to different grades in five of the nine cases.
- **What exactly made the difference.** The searchers, the search service and the number of passages (72 instead of 23) all changed at once.
- **How the other 66 grades would do.** "Grows with every experience" and "Talks to other AIs without words" are the two abilities the judges disagreed on most. "Hears that something is wrong" is not one of those.

## Files

- `votes.json`: the grades and all 162 votes, with reasons and quotes.
- `findings.json`: every finding with its source and the phrase it is cited for. The longer passages the judges read are not here, because they belong to the sites they come from.

Details added along the way: after the searches and before the votes, pages of user forums were labelled as press, the same page under two addresses was counted once, and a few product names were masked in the new passages. After the voting had begun, one more name was masked in the passages about Gemini. The six votes this touched were asked again and stayed the same. One vote whose quote was not in the passages was asked again, too. The test cost 8.78 dollars.
