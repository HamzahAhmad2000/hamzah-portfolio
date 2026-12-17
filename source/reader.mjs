import { chapters, pad, pdf } from './catalog.mjs'
import { pages, metrics, comparison } from './stories.mjs'
import { header, footer, html, art } from './home.mjs'
import { icon, shouts, swish } from './marks.mjs'

const extra = (title, content, id) => `<aside class="extra js-only" data-demo="${id}">
    <h3>${title}${shouts}</h3>${content}</aside>`

function scenes(title,frames,caption) {
  return extra(title,`<div class="scene-strip" aria-live="polite" aria-atomic="true">
    ${frames.map(([speaker,text,reply],i)=>`<div class="frame" ${i?'hidden':''}><span class="eyeline">${speaker}</span>
      <p class="balloon">${text}</p><p>${reply}</p></div>`).join('')}
    </div>
    <div class="demo-footer"><button class="btn switch">${icon('book')}<span>Next panel</span></button>
    <span class="scene-count">1 / ${frames.length}</span><small>${caption}</small></div>`,'scenes')
}
const extras={
  5:scenes('Where does the assistant stop?',[
    ['Dispatcher','“Tell our drivers the Friday pickup moves to 3 pm.”','The signed-in user requests a change. The API checks the active organisation and the user’s permissions.'],
    ['Announcement specialist','“Friday pickup starts at 3 pm. Please check your route before leaving.”','The assistant returns a draft to the form. The user can edit it or undo it. No announcement has been published.'],
    ['Dispatcher','“Wait, that’s only for the east depot.”','The user corrects the audience before saving. The application checks the write permission at submission.']
  ],'Illustrative workflow. No connection to the live platform.'),
  9:scenes('A caller changes course',[
    ['Caller','“Could we move the demo…”','A partial transcript has four or more words. Once stable, the system can start drafting a scheduling suggestion.'],
    ['Caller','“…to our office instead of doing it online?”','The second half changes the request. Cancel the old reply before it reaches the rep.'],
    ['Coaching hint','“Check which office and who will attend.”','The revised hint fits the whole sentence. The time and date never needed to change.']
  ],'Illustrative transcript. Advance at your own pace.'),
  13:extra('Try the interest matcher',`<p>One rider likes <strong>football, coffee and reading</strong>. Change the second rider’s interests to see how their overlap changes.</p>
    <div class="choices" role="group" aria-label="Second rider’s interests">
      ${['Football','Coffee','Reading','Cycling','Art'].map((v,i)=>`<button aria-pressed="${[0,1,3].includes(i)}" data-tag="${v}">${v}</button>`).join('')}
    </div>
    <div class="math"><div class="meter"><span style="width:50%"></span></div>
    <output aria-live="polite">2 shared ÷ 4 distinct = 50%</output></div><small>This example uses fixed keywords to isolate the Jaccard calculation.</small>`,'interest'),
  15:extra('Compare FACT and FACT++',`<div class="choices" role="group" aria-label="Score to compare">
    ${[4,1,2,3,0].map((n,i)=>`<button aria-pressed="${!i}" data-score="${n}">${n===4?'Frame accuracy':metrics[n]}</button>`).join('')}</div>
    <div class="scoreboard">
      ${comparison.slice(-2).map((r,i)=>`<div data-values="${r.slice(1).join(',')}"><strong>${r[0]}</strong><div class="meter"><span style="width:${r[5]}%"></span></div><span>${r[5]}%</span></div>`).join('')}
    </div><output aria-live="polite">FACT++ gains 1.8 percentage points in frame accuracy.</output>`,'result'),
  18:extra('Light up the board',`<div class="board-row"><div class="board" role="group" aria-label="Reaction board">
    ${Array.from({length:9},(_,i)=>`<button aria-label="Pad ${i+1}" data-pad="${i}" aria-pressed="${i===4}"></button>`).join('')}
    </div><div><p>Tap the lit pad to move the light. The tabletop version senses a hand above the board.</p><output aria-live="polite">0 of 5 lights</output>
    <button class="reset">Start over</button></div></div>`,'lights'),
  19:extra('Does the kitchen need another bag?',`<p>Seven meals need 875 g of rice. There are 300 g at home, and the shop sells 1 kg bags.</p>
    <label for="rice">Extra rice per meal <b>0 g</b></label>
    <input id="rice" type="range" value="0" min="0" max="150" step="5">
    <output aria-live="polite">Buy 1 bag. After seven meals, 425 g will remain.</output>`,'rice')
}

function galleryDialog() {
  return `<dialog class="viewer" aria-labelledby="viewer-caption">
    <div class="viewer-head">
      <span class="viewer-count"></span>
      <button type="button" data-action="zoom" aria-label="Zoom in">${icon('zoom')}${icon('fit')}</button>
      <button type="button" data-action="close" aria-label="Close gallery">${icon('x')}</button>
    </div>
    <div class="viewport"><img alt=""></div>
    <div class="viewer-caption">
      <button type="button" data-action="prev" aria-label="Previous image">${icon('left')}</button>
      <p id="viewer-caption"></p>
      <button type="button" data-action="next" aria-label="Next image">${icon('right')}</button>
    </div>
  </dialog>`
}
function navAtEnd(c) {
  const i = chapters.indexOf(c)
  const next = chapters[(i+1)%chapters.length]
  const prev = chapters[(i-1+chapters.length)%chapters.length]
  return `<nav class="more-stories" aria-label="Other stories">
    <a href="${prev.id}.html" rel="prev">${art(prev.art)}<span>Previous story<strong>${prev.name}</strong></span></a>
    <a class="index-return" href="index.html#${c.section}">${icon('grid')}${c.section}</a>
    <a href="${next.id}.html" rel="next"><span>Next story<strong>${next.name}</strong></span>${art(next.art)}</a>
  </nav>`
}
export function reader(c) {
  const jump = c.pages.length>1 ? `<nav class="jump" aria-label="In this story">${c.pages.map(n=>`<a href="#${pages[n].key}">${pages[n].title}</a>`).join('')}</nav>` : ''
  return html(`${c.name} — Hamzah Ahmad`, c.summary, `${header(c.section)}
  <main class="wrap" id="main" style="--tint:${c.tint}">
    <article>
      <div class="story-hero bordered hero-${c.id}">
        <div class="story-art">${art(c.art,true)}</div>
        <div class="story-title">
          <div class="eyeline"><a href="index.html#${c.section}">${c.section}</a> / ${c.topic}</div>
          <h1>${c.name}</h1>
          <p>${c.lead}</p>
          <div class="tools-used">${c.tags.map(t=>`<span>${t}</span>`).join('')}</div>
          ${c.url?`<a class="btn" href="${c.url}">${icon(c.id==='fact'?'paper':'globe')}${c.link}</a>`:''}
        </div>
      </div>
      ${jump}
      <div class="reading">
      ${c.pages.map(n=>`<section class="story-block sheet-${n}" id="${pages[n].key}">
        <div class="row-title"><h2 class="display">${pages[n].title}</h2><span class="rule">${swish}</span></div>
        <div class="story-body">${pages[n].body}</div>
        ${extras[n]||''}
      </section>`).join('')}
      <nav class="reader-end" aria-label="Other formats">
        <a href="comic.html#p${c.pages[0]}">${icon('book')} Read the comic</a>
        <a href="${pdf}#page=${c.pages[0]}">${icon('paper')} Open PDF on page ${pad(c.pages[0])}</a>
      </nav>
      </div>
    </article>
    ${navAtEnd(c)}
  </main>${footer()}${galleryDialog()}<script src="assets/reader.js" defer></script>`, 'story')
}
