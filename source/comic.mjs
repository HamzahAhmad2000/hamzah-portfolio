import {bookPages, toc} from './book.mjs'
import {pages} from './stories.mjs'
import {byPage, pad} from './catalog.mjs'
import {icon, logo} from './marks.mjs'
import {pdfButton} from './home.mjs'

const summaries = {
  3: 'A parcel has to make it from a map to someone’s doorstep. I built RoutOP so a dispatcher could follow that journey in one place.',
  4: 'A customer signs in once, then switches between pages and API calls. Keeping that session intact shaped how I routed traffic on Google Cloud.',
  5: 'When an assistant drafts a change to a delivery plan, who should get the last click?',
  6: 'A short list looked like a complete one to the assistant. I changed how RoutOP tells it that there’s more to read.',
  7: 'On a sales call, a useful hint that arrives too late is useless. We separated live coaching from the work that can wait.',
  8: 'Two people speak over one another. Separate audio tracks help the coach keep up with who said what.',
  9: 'Sometimes the last few words of a sentence change the whole request. I had to teach the system when to drop its first suggestion.',
  10: 'A blank survey can be intimidating. Eclipseer lets you start with one question and edit the draft it gives you.',
  11: 'The cloud bill told a different story from the traffic. I tracked down duplicate infrastructure left over from a migration.',
  12: 'My commute to university took an hour each way. With no campus bus nearby, I started asking who else was making that trip.',
  13: 'How do you suggest a travel companion to a new student who’s never shared a ride? We started with their interests.',
  14: 'In a kitchen video, the room may barely change while a hand reaches, grasps and pours. Could hand positions tell those actions apart?',
  15: 'Our model got more individual frames right. It still struggled to tell exactly where one action ended and the next began.',
  16: 'At Sanwa Comtec I trace alerts back to their source and work with AWS CloudWatch, CloudTrail, Security Hub and GuardDuty.',
  17: 'A user loses permission halfway through a session. Which parts of the system know about the change?',
  18: 'I soldered a camera to a controller, built a game you could play by waving a hand, and made an attendance logger.',
  19: 'A soccer match changes the week’s training. A family meal changes the shopping list. I wanted an app that could handle both.',
  20: 'My proposed master’s research asks how we can limit and verify the permissions of AI code reviewers.'
}

function pageInfo(n, label) {
  if (n === 1) return ['Cover','A long commute, a soccer match and a handful of sensors turned into three of my favourite projects. Pick a panel to start.','index.html#projects','Explore projects']
  if (n === 2) return ['In this issue','My path from tutoring to engineering, the tools I work with and the stories in this issue.','index.html#about','About me']
  const c = byPage(n)
  const p = pages[n]
  const link = c.id+'.html'+(n===c.pages[0] ? '' : '#'+p.key)
  return [label, summaries[n], link, 'Read article']
}

export function comic() {
  const options = toc.map(([, label, n])=>{
    const [name, description, href, action] = pageInfo(n,label)
    return `<option value="${n}" data-title="${name}" data-description="${description}" data-href="${href}" data-action="${action}">${pad(n)} · ${name}</option>`
  }).join('')
  // The printed edition and web reader use exactly the same typesetting.
  // Only load the pages next to the current one when browsing the web edition.
  const pagesHTML = bookPages().replaceAll('<img ', '<img loading="lazy" ')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Issue 01 — Hamzah Ahmad’s graduate portfolio</title>
<meta name="description" content="Read all 20 pages of Hamzah Ahmad’s illustrated software engineering portfolio.">
<meta name="theme-color" content="#17191e">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/base.css">
<link rel="stylesheet" href="assets/pages.css">
<link rel="stylesheet" href="assets/comic.css">
<script src="assets/motion.js" defer></script>
<script src="assets/comic.js" defer></script>
</head>
<body class="comic">
<header class="book-tools">
  <a href="index.html" class="back-site">${logo}<span><span>Back to </span>portfolio</span></a>
  <a href="index.html#projects" class="article-link">Explore projects</a>
  ${pdfButton}
</header>
<main class="desk" aria-label="Graduate portfolio">
  <div class="scroll-paper" tabindex="0" aria-label="Comic reader. Use left and right arrow keys to turn pages.">
    <div class="paper-stack"><div class="bound">${pagesHTML}</div></div>
  </div>
  <aside class="pocket">
    <div class="pocket-head"><h2></h2><span>Issue 01</span></div>
    <p></p>
    <a class="article-link" href="index.html#projects">Explore projects</a>
  </aside>
</main>
<nav class="controls" aria-label="Page controls">
  <div class="page-tools">
    <a href="index.html" class="compact-back" aria-label="HA! Back to portfolio">${logo}</a>
    <button class="contents-link" aria-label="Contents" title="Contents">${icon('grid')}<span>Contents</span></button>
    <button class="motion" aria-pressed="true" title="Animate panels">${icon('motion')}<span>Motion on</span></button>
  </div>
  <div class="page-turns">
    <button class="flip prev" aria-label="Previous page" title="Previous page (left arrow)">${icon('left')}</button>
    <label class="page-pick">
      <span class="page-num" aria-hidden="true"></span><span class="current-title" aria-hidden="true"></span>${icon('right')}
      <select aria-label="Go to page">${options}</select>
    </label>
    <button class="flip next" aria-label="Next page" title="Next page (right arrow)">${icon('right')}</button>
  </div>
  <div class="page-tools">
    <button class="magnify" aria-label="Zoom in" title="Zoom in" aria-pressed="false">${icon('zoom')}${icon('fit')}<span>Zoom in</span></button>
    <button class="expand" hidden aria-label="Full screen" title="Full screen">${icon('fit')}${icon('x')}<span>Full screen</span></button>
  </div>
</nav>
<div class="turn-status" role="status" aria-atomic="true"></div>
</body>
</html>`
}
