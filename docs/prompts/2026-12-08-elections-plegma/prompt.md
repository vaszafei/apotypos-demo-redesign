# Prompt (2026-12-08, claude/elections-plegma)

Session start: examine the last Opus session and the elections polls handoff (`docs/prompts/2026-12-08-elections-polls/handoff.md`, DeepSeek is still adding polls), see what Εκλογές shows now, and add the page to the plegma world.

> examine last opus session and elections polls handoff, deepseek now working on taking the data
> we can work with elections page
> as we have for now some data for elections right? the elections are the real data, and the polls are the prediction right?
> we have to see what we displaying now for elections and add the page to plegma world

My answer: results are the real data; polls are measurements (intention, estimate), not strictly predictions. Today `/elections` is the static prototype `elections-v2.html`: press coverage of parties, with only `vote2023` (June 2023, 8 parties) and 12 hand-typed 2025 monthly poll averages as election data. There is no Nuxt page. I proposed four directions (time web, party web, results map, ownership layer).

> mock 1 and 2, no outlets for now

Scope: mock the time web (1) and the party web (2) on the real page, `/elections-world`, from the archived Ministry results and the poll records. No outlets, owners or coverage. Branch `claude/elections-plegma` in a worktree off `claude/analyses-restyle` (`4ac3404`), so the poll data commits are in it and the other sessions' uncommitted work is not.
