---
title: Dio File Manager
date: 2026-11-16
tags: [tool, project, windows, c, github, file manager, gnome, cui]
description: "A fast, light and smooth file manager for Windows, written in C. One file under 800 KB."
repoUrl: "https://github.com/omid3098/dio-file-manager"
meta: "Open source · 2026"
image: "/assets/img/blog/dio-file-manager/grid-dark.png"
hero:
  tagline: "A fast, light and <em>smooth</em> file manager."
  sub: "For Windows, written in C. One file under 800 KB."
  icon: "/assets/img/blog/dio-file-manager/icon.svg"
  film: "/assets/video/blog/dio-file-manager.mp4"
  filmPoster: "/assets/img/blog/dio-file-manager/film-poster.webp"
  filmAlt: "A 54-second tour of Dio File Manager."
  links:
    - label: "Install with your agent"
      href: "#install"
      primary: true
    - label: "View on GitHub"
      href: "https://github.com/omid3098/dio-file-manager"
  prompt: |
    Install Dio File Manager on this Windows PC and make it my default file manager. In PowerShell, run:

    irm https://github.com/omid3098/dio-file-manager/releases/latest/download/install.ps1 | iex

    Then tell me to press Win+E.
  note: "Tested on Windows 11, not yet on Windows 10. Updates ask before downloading and restarting, verify the download, and roll back if a restart fails. If the app ever closes unexpectedly, a local Crash Report lets you inspect or copy the details."
  download: "https://github.com/omid3098/dio-file-manager/releases/latest/download/dio-file-manager.exe"
  steps:
    - title: "Open it"
      text: "Put the file in a folder of your own and open it. It is not signed, so Windows may warn you the first time: choose More info, then Run anyway."
    - title: "Make it the default"
      text: "Open the main menu, the three lines at the top, and turn on Use as Default File Manager. Win+E follows after you sign out and back in."
    - title: "Pin it"
      text: "Right-click the file and choose Pin to Start."
---

<section id="features" class="product-section">
<h2>Small, <em>and it keeps up</em>.</h2>
<div class="bento">
<div class="tile"><img src="/assets/img/blog/dio-file-manager/disk-tree-dark.png" width="960" height="600" alt="Disk Tree showing how much space each folder uses" loading="lazy"><div class="tile-text"><b>Disk Tree</b><p>See what fills a folder. Open Disk Tree with Ctrl+3.</p></div></div>
<div class="tile"><img src="/assets/img/blog/dio-file-manager/what-grew-dark.png" width="640" height="400" alt="What grew showing which folders grew this week" loading="lazy"><div class="tile-text"><b>What grew</b><p>Click a drive's growth chip to see which folders grew this week.</p></div></div>
<div class="tile"><img src="/assets/img/blog/dio-file-manager/just-made-dark.png" width="960" height="600" alt="Just Made showing recent files grouped by folder" loading="lazy"><div class="tile-text"><b>Just Made</b><p>Files created while the app is open, grouped by folder from the last 24 hours. Move to Trash, with Undo.</p></div></div>
<div class="tile"><img src="/assets/img/blog/dio-file-manager/blink-compare-dark.png" width="960" height="600" alt="Two pictures open in the split comparison view" loading="lazy"><div class="tile-text"><b>Compare two pictures</b><p>Pick two pictures. Drag the split, hold Space to flip, or let them blink.</p></div></div>
<div class="tile"><img src="/assets/img/blog/dio-file-manager/either-keyboard-dark.png" width="960" height="600" alt="Search finding files typed with the wrong keyboard layout" loading="lazy"><div class="tile-text"><b>Either keyboard</b><p>Search folders and subfolders, even when you type on the wrong English or Persian keyboard layout.</p></div></div>
<div class="tile"><img src="/assets/img/blog/dio-file-manager/agent-menu-dark.png" width="960" height="600" alt="The coding agent menu with Suggest names, What is this, and Why is this here" loading="lazy"><div class="tile-text"><b>Ask your coding agent</b><p>Suggest names, What is this, or Why is this here? Uses your installed coding agent, read-only. No API key.</p></div></div>
<div class="tile"><img src="/assets/img/blog/dio-file-manager/folder-view-dark.png" width="960" height="600" alt="A folder view with folder sizes and dimmed hidden items" loading="lazy"><div class="tile-text"><b>Your view, remembered</b><p>Each folder keeps its view, zoom and sort. Real folder sizes, a reflowing grid, and dimmed hidden items. Light or dark.</p></div></div>
<div class="tile"><div class="keys" aria-label="Win plus E"><kbd>Win</kbd><span>+</span><kbd>E</kbd></div><div class="tile-text"><b>Instead of Explorer</b><p>One switch makes Win+E open Dio File Manager, and one gives it back.</p></div></div>
</div>
</section>
