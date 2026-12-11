---
title: "16 Days After I Canceled My Claude Subscription"
date: 2026-12-11
tags: [ai, google, gemini, tools]
description: "I switched from Claude to Google AI Ultra. Here’s how Gemini 4 Neon and Carbon did on my projects, how much of my quota I had left, and why I’m keeping Ultra."
translation: google-ai-ultra-models-review-fa
image: "/assets/img/blog/google-ai-ultra-models-review/cover.png"
---

Honestly, apart from the first few days, I didn’t miss Opus or Fable at all.

The funny thing is, this is what I wrote on my second night with Gemini 4 Neon in charge of the night shift.

> I really feel like it’s not getting the job done.

I canceled my Claude subscription and signed up for the highest Google AI Ultra plan to try it as my main provider for a month.

In [Part 1](/writing/google-ai-ultra-benefits/), I wrote about what comes with the subscription and said I’d share what I thought of the models after a week or two of using them.

Here’s how the first 16 days went, from November 21 to December 7.

![A black keyboard with a Gemini key and a loose orange Claude key on the desk](/assets/img/blog/google-ai-ultra-models-review/cover.png)

## The first few days were rough

I hand some of my work over to my agents before I go to bed so they can get it done by morning. One agent is in charge of the others and decides how to keep things moving if they get stuck.

One of the first jobs I put Neon in charge of overnight was a project to turn photos into 3D models on Google Colab.

When I woke up, I found they’d gotten stuck and stayed there. They’d spent much of the night building test tools, doing one review after another, and handing work from one agent to the next. By the time they tested the actual work on Colab and found the real problem, it was almost morning.

That’s exactly the kind of thing I’d put an agent in charge of the others to prevent!

But I started to notice another problem too.

I have a kit of skills and instructions that tells my agents how to work. A lot of those instructions worked well with the models I’d used before, and I thought they were perfectly clear.

Once I switched models, I realized how much of what I thought I’d written down was just what the old model did by default.

My kit depended on the model more than I’d thought.

## What Neon did that really surprised me

I’ve been working on a file manager for Windows called Dio File Manager.

![Dio File Manager in dark mode with files shown in a grid](/assets/img/blog/dio-file-manager/grid-dark.png)

In one thread, I asked Neon to get the executable under 300,000 bytes.

It started at 813,568 bytes.

Removing the AI parts and making a few other optimizations got it down to about 710,000 bytes. It still had to cut more than half of what was left.

Neon wrote its own PE packer to compress the Windows executable, added a tiny bit of code to unpack it when it starts, and pulled out just the icons the app actually needed from the Lucide set.

In one local build, the executable came out at **299,008 bytes.**

Just 992 bytes under the limit I’d set!

The change was still in review on December 7. After a few rounds of feedback from Sol and some revisions, the team merged it the next day. The Windows executable in [v0.1.23](https://github.com/omid3098/dio-file-manager/releases/tag/v0.1.23), released on December 8, came out at **290,816 bytes.**

Out of everything I worked on with Neon during this stretch, this surprised me the most.

![Dio File Manager executable sizes compared with the 300,000-byte target. The local build was 299,008 bytes and the December 8 release was 290,816 bytes.](/assets/img/blog/google-ai-ultra-models-review/dfm-under-300kb.png)

## How did Carbon do?

I didn’t work with Gemini 4 Carbon much myself. On my team it mostly gave advice and reviewed the work.

So before writing this, I asked the team to go back through those 16 days and see how much of Carbon’s feedback actually helped us.

Here are a few examples.

In the same file manager, there’s an option to turn off app icons. The automated tests missed a bug that Carbon caught in the screenshots. Even with app icons turned off, `.ico` files were still showing their icons. Carbon even spotted how jagged and low-quality some of the icons looked.

On another project, it caught a few readability and layout problems before we spent much time rendering a video.

In Persian text, for example, it flagged “10k sprites” being translated as <bdi lang="fa" dir="rtl">۱۰ هزار شکلک</bdi>, which means “10,000 smileys.”

A few times it also signed off on work with no hesitation, and I spotted the problem as soon as I saw it.

In one video, we were comparing the speed of two ways to render something. We drew a longer bar for the one that took less time to render. If you looked at it as a chart, you’d read it the exact opposite way from what we meant.

Carbon had approved it because the team built exactly what we’d asked for in the original brief!

Overall, Carbon helped my team most when it reviewed visuals and Persian text. Codex still does most of the backend work and application logic, so I don’t have a fair comparison between them for that kind of work.

![Summary of Carbon’s reviews over 16 days, including where its feedback helped and where it signed off too soon](/assets/img/blog/google-ai-ultra-models-review/carbon-16day-audit.png)

## How much did I have left?

Over those first 16 days, I used Ultra alongside other models for almost everything I worked on, from coding and graphics to site updates, Persian typography tools, rendering tests, and heavy processing on Colab.

Late on December 11, I had only **9 percent** of my weekly Gemini quota left in Antigravity.

We’d used Colab a lot, too. When I checked that night, I still had 2,237.60 compute units left out of the 2,583.20 I started with, including carryover. My balance was down 345.60 units. I still had **86.6 percent** left.

On top of that, I get $100 in Google Cloud credit every month for Google Cloud services and the Gemini API. I have one year from the day each credit is granted to use it.

![December 11 balances. Antigravity had 9 percent of its weekly Gemini quota left. Colab had 2,237.60 of 2,583.20 compute units left, or 86.6 percent.](/assets/img/blog/google-ai-ultra-models-review/ultra-16day-headroom.png)

## Am I keeping the subscription?

Definitely.

I was going to try Gemini for a month. Just 16 days in, I was already thinking about canceling my OpenAI subscription too and getting a second Ultra subscription instead. I could use the monthly credit for the bots I run on my server.

But now that Astra 6.3 is out, I’ll probably keep my OpenAI subscription after all.

I already call Antigravity from inside T3 Code, and that draws on the same weekly Gemini quota.

Google’s [pilot](https://aistudio.google.com/docs/google-ai-plan-in-other-apps) runs through January 9, 2027. It gives Ultra subscribers a separate monthly allowance to use Gemini directly in some coding tools, including OpenCode. I’d love to have that kind of access across the tools I use.

Usage through the Gemini API is still billed separately.

If you’ve been using the new Gemini models too, especially if you used to use Claude, I’d love to know how much you’ve missed it.
