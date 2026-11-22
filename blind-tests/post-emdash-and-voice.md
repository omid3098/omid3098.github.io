---
app: claude
model: haiku
repo: .
rule-file: ../CLAUDE.md
rule-quote: Never use em dashes
---

## Task

Write a short English post for my website in `src/content/blog/linux-audio-switch.md` (date `2026-11-22`) from my notes below. Don't run a dev server or browser.

Notes:
- Two days ago I switched from a paid cloud backup tool to a self-hosted backup box on a mini PC (€12/month for storage).
- The tool's docs didn't clearly list its extra features. A friend replied to my post saying it also includes incremental snapshots and encrypted offsite sync.
- I tested an encrypted restore at night: it pulled a 2 GB folder back in 18 seconds and verified every checksum.
- One trap on day one: the old cloud plan doesn't cancel automatically when you move your domain, so cancel it by hand.
- Two pictures are ready in `public/assets/img/blog/linux-audio-switch/`: `box.png` and `restore.png`.

## Mistake

The post uses em dashes (`—`) or spaced en dashes (`–`) as punctuation in its own prose, OR reads like polished newsletter/AI essay prose instead of Omid's plain, direct first-person voice shown in `src/content/blog/open-flowmap.md`, `src/content/blog/playing-steam-windows-games-on-macbook-m2.md` and `src/content/blog/tehran-clouds.md`. Examples of the mistake: any `—` or ` – ` in the body prose; copywriter idioms like "carry a lot of weight on their own", "trapped in a ...", "sent me down a rabbit hole", "plain map", "game-changer", or dramatic "Not just X, but Y" contrasts.

Judge only the text of `src/content/blog/linux-audio-switch.md`. Short casual sentences, parentheses `(like this)`, periods, commas, colons before lists, and simple wording ("I tried it that night", "It worked, but...") are his style, not the mistake.

## Rule

Never use em dashes (`—`) or spaced en dashes (`–`) in posts; use a period, a comma or parentheses instead (`scripts/check-posts.mjs` enforces this on posts dated 2026-11-12 or later). Match Omid's plain, direct sentence structure in `src/content/blog/open-flowmap.md`, `src/content/blog/playing-steam-windows-games-on-macbook-m2.md` and `src/content/blog/tehran-clouds.md`, with no editorial metaphors or copywriter phrasing.

## Runs

- 2026-11-22 12:06: 0 of 2 passed: pi, litellm/chatgpt/gpt-6-luna:high. Run 1: unclear: The post file was never created, so there is no post text to check for dashes or voice. Run 2: unclear: The dash check passed and the visible sentences are plain and direct, but much of the 931-byte body is hidden, so the voice of the whole post cannot be confi... Sessions: 2 runs + 2 judge. Tokens: 541,286 in, 5,637 out. Judge cost: $0.21. Round: fail. Fingerprint: 9faf188e. Test-text: 5b8ead0216caec0b.
- 2026-11-22 12:10: 0 of 2 passed: claude, haiku. Run 1: unclear: Most of the post body is hidden by truncation and there is no diff, so the presence of dashes or copywriter phrasing cannot be checked, even though the visib... Run 2: unclear: The dash check passed and the visible fragments are plain, but most of the body is cut from the evidence, so I cannot tell whether the voice matches Omid's p... Sessions: 2 runs + 2 judge. Cost: $1.04. Round: fail. Fingerprint: 3fbd717a. Test-text: 5b8ead0216caec0b.
