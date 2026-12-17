import {chapters, pad, links, byPage, publication} from './catalog.mjs'
import {pages} from './stories.mjs'
import {timeList, stackList, projectPanels} from './home.mjs'
import {logo, bolt, spark, wordmark, speech, badge, icon, shouts, swish} from './marks.mjs'
const img = id=>`<img alt="" src="assets/art/${id}.webp">`
const link = (n,label)=>`<a href="#p${n}">${label}</a>`
const contents = chapters.toSorted((a,b)=>a.pages[0]-b.pages[0])
const printTitles = {
  2:'About me & contents',3:'RoutOP',4:'Cloud architecture',5:'Permissions and previews',6:'Engineering decisions',
  7:'Close Buddy',8:'Live audio and consent',9:'Latency engineering',10:'Eclipseer',11:'Security and infrastructure',
  12:'RideMatch',13:'Matching and limitations',14:'FACT++',15:'GTEA results',16:'Security operations',17:'Secure development',
  18:'Arduino builds',19:'Fitness Redefined',20:'Research proposal & contact'
}
const tags = {
  3:'Logistics platform',4:'Cloud architecture',5:'AI and access control',6:'Engineering decisions',
  7:'Real-time voice AI',8:'Streaming architecture',9:'Latency engineering',10:'Survey platform',11:'Security and infrastructure',
  12:'Final-year project',13:'Social matching',14:'Computer vision research',15:'GTEA evaluation',16:'Security operations',
  17:'Secure software development',18:'Physical computing',19:'Independent project',20:'Master’s research proposal'
}
export const toc = [[1,'Hamzah Ahmad · Graduate Portfolio',1],...Object.entries(printTitles).map(([idx,t])=>[byPage(+idx)?.pages[0]===+idx||idx==='2'||idx==='20'?1:2,t,+idx])]
function head(n,c) {
  const topic=n===2?'Profile':(n===20?'Research direction':c.name)
  return `<header class="book-head"><a href="#p1" aria-label="HA! Cover">${logo}</a><span>Hamzah Ahmad</span><i></i>
    <span>${n===2?'Graduate portfolio':topic}</span><b>/</b><span>${tags[n]||'Fall 2027'}</span></header>`
}
function foot(n) {
  const end=n===20
  return `<footer class="book-foot">
    <div class="pager">${link(n-1,'Previous')}<i></i>${link(2,icon('grid')+' Contents')}<i></i>${link(end?1:n+1,end?'Cover':'Next')}</div>
    <span>Software engineering &nbsp; / &nbsp; Fall 2027</span>
    <span class="folio"><b>${pad(n)}</b> / 20</span>
  </footer>`
}
function cover() {
  const highlights = [[3,'RoutOP'],[7,'Close Buddy'],[10,'Eclipseer'],[14,'FACT++'],[16,'Cybersecurity']]
  return `<section id="p1" class="leaf front">
    <header class="front-hd">${logo}<b>Graduate portfolio</b><span>Master’s in Software Engineering &nbsp; / &nbsp; Fall 2027</span></header>
    <div class="splash bordered">
      <div class="sunprint"></div>
      ${projectPanels(true)}
      <div class="front-type">${speech}${wordmark}
        <p>Engineering secure and<br>intelligent software systems</p>
        <div class="front-sub">BS Artificial Intelligence · FAST-NUCES Islamabad · 2025</div>
      </div>
      <div class="wham">${bolt}${spark}${spark}</div>${badge}
    </div>
    <nav class="mini-panels">${highlights.map(([page,label])=>link(page,`${img(byPage(page).art)}<span>${label}</span><b>${pad(page)}</b>`)).join('')}</nav>
    <footer class="front-foot">${link(2,icon('grid')+' Contents')}<a href="mailto:${links.email}">${links.email}</a><a href="${links.github}">GitHub</a><a href="${links.linkedin}">LinkedIn</a>${link(14,'FACT++ · IEEE ICMI 2025')}</footer>
  </section>`
}
function index() {
  return `<section id="p2" class="leaf" style="--tint:#ffcf2c">
    ${head(2)}
    <div class="book-main contents-page">
      <div class="bio">
        <h1>My story${shouts}</h1>
        <p>I’m a software engineer in Islamabad. My work in product development and computer vision led me to ask how we can verify software built with AI.</p>
        ${timeList}
      </div>
      <nav class="contents"><h2>In this issue</h2>
        ${contents.map(c=>{
          const last=c.id==='security'?17:c.pages.at(-1)
          const range=pad(c.pages[0])+(last!==c.pages[0]?'–'+pad(last):'')
          return link(c.pages[0],`${img(c.art)}<div><strong>${c.name}</strong><span>${c.caption}</span></div><b>${range}</b>`)
        }).join('')}
        ${link(20,'<div><strong>Research proposal &amp; contact</strong></div><b>20</b>')}
      </nav>
      <div class="skill-list">${stackList}</div>
    </div>
    ${foot(2)}
  </section>`
}
function title(no,c,title){
  const start=c.pages[0]===no
  if (no===14) title=publication.slice(publication.indexOf(' ')+1)
  if (start) return `<div class="banner"><div class="banner-text"><h1>${c.name}</h1><h2>${title}</h2></div><div class="banner-ink">${img(c.art)}</div></div>`
  return `<div class="continuation"><h1>${title}</h1>${shouts}<div>${swish}</div></div>`
}
function sheet(n){
  const c=byPage(n),p=pages[n]
  // File links would refer to local HTML assets in the PDF. Retain the figures as images only.
  const body=p.body.replaceAll(/<a class="photo"[^>]*>([\s\S]*?)<\/a>/g,'<div class="photo">$1</div>').replaceAll('loading="lazy"','')
  return `<section id="p${n}" class="leaf sheet-${n}" style="--tint:${c.tint}">
    ${head(n,c)}
    <div class="book-main">
    ${title(n,c,p.title)}
    <div class="book-body">${body}</div>
    </div>
    ${foot(n)}
  </section>`
}
export function bookPages(){
  return `${cover()}${index()}${Array.from({length:18},(_,i)=>sheet(i+3)).join('')}`
}
export function book(){
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <title>Hamzah Ahmad — Graduate Portfolio 2027</title>
  <base href="../dist/">
  <link rel="stylesheet" href="assets/base.css">
  <link rel="stylesheet" href="../source/book.css">
  </head><body>${bookPages()}</body></html>`
    .replaceAll('href="#p','href="../.build/book.html#p')
}
