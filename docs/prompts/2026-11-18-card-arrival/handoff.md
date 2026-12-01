---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-18T20:00:00Z"
title: "Card arrival effect (#195 logo-like cut, #196 fewer lines), built and shown locally only"
summary: "#192, #193 and the grow intro of #194 are done locally and not pushed; two new issues #195 and #196 about the black-bar card reveal are open and nothing is built for them."
keywords: ["plegma", "card-transition", "plegma-blocks", "logo", "issue-195", "issue-196", "issue-194", "local-only", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work locally (no push) on the card arrival effect: #195 (logo-like diagonal cut, two offset sections move into one row) and #196 (fewer lines, to compare). Mock options on the real page, give a localhost URL."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-intro (checked out)"
head: "7462c87"
---

Continues `docs/prompts/2026-11-18-nav-search/handoff.md` (the #192-#194 plan of the session before). Read that only for the Plegma stage background; this one replaces its state section.

## What the user asked for now (their words, shortened)

Work on the card transitions, locally, on the next session. They want to look at the logo: the "/" cuts the word and the right part (ΥΠΟΣ) sits a little lower than the left part (ΑΠΟΤ). The card reveal was a diagonal of many black bars. Their thought: use fewer lines, or use the logo idea reversed: a diagonal like the logo appears, the two cut sections appear not in the same row, then the sections come into the same row, the "/" disappears and the card builds. They want a "distinct, wow, minimal" effect. They said to make issues first (done: #195, #196).

## State (verified in this session)

- **No push anywhere.** The user said "not push, make it here local and give me the url to validate locally". Keep that unless they say otherwise.
- Local `main` = `180e757`, two merge commits ahead of `origin/main` (`ba45687`, PR #191): `claude/nav-search` (`6672f73`, #192) and `claude/plegma-tooltip` (`69748da`, #193). Both are merged into local `main` only.
- **Checked out: `claude/plegma-intro` at `7462c87`**, cut from local `main` (so it carries #192 and #193). It holds the "grow" intro (#194, one part). Not merged into `main`. The working tree has no tracked changes; untracked files under `docs/prompts/` are old handoffs and prompts.
- The user approved #192 ("its good"), asked for #193's variant (tooltip keeps the title, the web drops its label), and picked "grow, a little later" for the web intro. They have not yet looked at the final `7462c87` build in their own browser (I only have my screencasts).
- Dev server was running on port 3000 (`npm run dev -- --port 3000` from `web/`, started by me, log in my scratchpad). It may be gone; start it again from `web/` (Node 22).
- Typecheck (`npx nuxt typecheck` in `web/`) passed at `7462c87`. `check:pointer` was not re-run after these changes (it takes about 10 minutes; run `--only <name>`).

## Open issues

- **#195** card arrival like the logo, reversed (the user's preferred idea). **#196** fewer lines (option to compare). Both say what is undecided: the offset and timing, per card or once per page, what the content does while it builds, reduced motion. Nothing is built.
- **#194** (moving between pages): only the theme to story web intro is done. Still open, not chosen by the user: ~0.7 s of empty ground in story to story (751-1421 ms after the click) and hero search to story (~0.9-2.4 s), the hard cut and zoom on theme to story, total time ~3.2-3.6 s.
- **#193** leftovers: the outlet page centre has an always-on «Ta Nea» label and its tooltip repeats it; the story page centre tooltip repeats the title card. Asked, unanswered.
- Session prompt and `report.md` under `docs/prompts/` are not written for #192-#194 (the project `CLAUDE.md` asks for them). The user said earlier they stopped the CE work loop for prototypes: branch, small commits, their own check on the preview.

## What exists in code for #195 and #196 (read, not changed)

- `web/app/assets/css/plegma.css:118-124`: `.plegma-card` has `--card-at: calc(var(--i) * 110ms)`; `.plegma-blocks > i` is one bar, a strip 2400px tall rotated 45deg, centred on the card diagonal, `scaleX(0)` to `1` to `0` over 420ms (`@keyframes plegma-block`), started at `calc(var(--card-at) + var(--k) * 28ms)` when `.plegma-orbit.is-in` is set. `.plegma-card-body` fades in with `opacity` 300ms delayed `card-at + 240ms`.
- `web/app/components/plegma/PlegmaCard.vue:6,18`: renders `BARS` (16) `<i>` elements in `.plegma-blocks`.
- `docs/redesign/prototypes/assets/logo.svg` (served as `/assets/logo.svg`). viewBox `0 -600 10505 4418`; left text clipped by `M-1000 -1600 L7142 -1600 L2328 4818 L-1000 4818Z`, right text by `M7618 -1600 L11505 -1600 L11505 4818 L2804 4818Z`; the left glyphs sit at y 0-1493, the right at y 1725-3218, so the right part is one line lower (offset ~1725 units) and the two clip edges leave a gap along the diagonal where the "/" is drawn. This is the geometry the user means.
- The image the user attached was only a tiny thumbnail of dark stripes (the current look); it carried nothing I could read beyond that.

## Measurements behind the issues (local dev server, CDP screencast, 1280x800)

The black bars cover each arriving card for about 0.5-1 s on every transition (theme to story ~1.6-2.1 s after the click, story to story ~3.0-3.6 s, hero search to story ~3.2-3.4 s, Home day dive ~2.7-3.2 s). Dev timings are slower than the generated site. These are screencast frames, too coarse to judge feel.

## Constraints that stand (user's, from this and earlier sessions; memory notes are machine-local under `~/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/`)

- Options are mocked on the real page, then the user picks; give a localhost URL and keep switches (`?x=`) temporary, removed once picked.
- Do not guess what the user meant and write it into an issue as fact (the #189 mistake). Read requests literally.
- Rectangular controls, the app's own type scale, loose and minimal Plegma look; never add decoration unasked.
- One branch per task (`claude/<name>`), small commits, conventional commits, end commit messages with the Co-Authored-By line from the session.

## Wrong paths to avoid

- Pushing or opening a PR (not asked).
- Running Plegma checks against `web/.output/public` without `npm run generate`.
- Taking the current bars as the design: the user finds them heavy; #195 asks for a different mechanism, not a tweak.
- Judging the feel from my screencasts: ask the user to look at the real page.

## Plausible next path

One path: new branch (for example `claude/card-arrival`) from `claude/plegma-intro` or from local `main` (ask which, since `claude/plegma-intro` is not merged), mock #195 as one or two versions of `.plegma-blocks` behind a temporary URL switch (diagonal "/" appears, two cut halves offset by a row, they slide into one row, "/" fades, content builds), add #196 (fewer bars) as the comparison, give the user the localhost URLs, and keep the winner only. Merging `claude/plegma-intro` into local `main` is a separate decision for the user.

Machine-local, not in the repo: test scripts and contact sheets in my scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/bd9dbcea-5bf6-4a31-ab69-096429822283/scratchpad/` (for example `intro.mjs`, `rec2.mjs`, uses `/usr/bin/google-chrome` with `playwright-core`). They may be gone; the recipe is a CDP `Page.startScreencast` before the click, then `montage` into contact sheets.
