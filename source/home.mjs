import { chapters, links, pdf, timeline, stacks } from './catalog.mjs'
import { icon, logo, wordmark, bolt, spark, shouts, speech, badge, streak, swish } from './marks.mjs'

export const art = (key, priority = false, alt = '') =>
  `<img src="assets/art/${key}.webp" alt="${alt}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
export const pdfButton = `<a class="btn pdf-link" href="${pdf}" download>${icon('download')}<span>Download PDF</span></a>`

export function html(title, description, body, kind='home') {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#fff9e9">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/base.css">
<link rel="stylesheet" href="assets/site.css">${kind==='story' ? '\n<link rel="stylesheet" href="assets/story.css">' : ''}
<script src="assets/motion.js" defer></script>
<script src="assets/site.js" defer></script>
</head>
<body class="${kind}" id="home">
<a class="skip" href="#main">Skip to content</a>
${body}
</body>
</html>`
}

export function header(active='home') {
  const story = active !== 'home'
  const prefix = story ? 'index.html' : ''
  return `<header class="site-hd"><div class="inner wrap">
    <a class="brand" href="${prefix}#home" aria-label="HA! Hamzah Ahmad home">${logo}</a>
    <nav id="navigation" aria-label="Portfolio">
      ${['home', 'projects','research','about','contact'].map(id =>
        `<a href="${prefix}#${id}" data-nav="${id}"${id===active?' aria-current="location"':''}>${id}${streak}</a>`).join('')}
    </nav>
    <div class="nav-actions">${pdfButton}
    <button class="menu" aria-controls="navigation" aria-expanded="false" aria-label="Open navigation">${icon('menu')}${icon('x')}</button></div>
  </div>${story?'<div class="progress"></div>':''}</header>`
}

const contactLinks = `<div class="socials">
  <a href="${links.github}" aria-label="GitHub profile" title="GitHub">${icon('github')}</a>
  <a href="${links.linkedin}" aria-label="LinkedIn profile" title="LinkedIn">${icon('linkedin')}</a>
  <a href="mailto:${links.email}" aria-label="Email Hamzah" title="Email Hamzah">${icon('mail')}</a>
</div>`

export function projectPanels(book=false) {
  const selected = ['ridematch','arduino','fitness'].map(id=>chapters.find(c=>c.id===id))
  return `<nav class="picture" aria-label="Featured projects"><div class="panel-field">
    ${selected.map(c=>`<a class="story-slice slice-${c.id}" href="${book?'#p'+c.pages[0]:c.id+'.html'}">
      ${art(c.art,true)}<span class="panel-name">${c.name}${book?`<b>${c.pages[0]}</b>`:''}</span>
    </a>`).join('')}
  </div></nav>`
}

function hero() {
  return `<section class="hero bordered" aria-label="Hamzah Ahmad">
  <div class="sunprint"></div>
  ${projectPanels()}
  <div class="cover-type">
    ${speech}${wordmark}
    <p class="role">Software Engineer <b>&amp;</b> AI Researcher</p>
    <div class="hero-actions"><a href="comic.html" class="btn hero-start">${icon('book')}Read the comic</a>${contactLinks}</div>
  </div>
  <div class="wham" aria-hidden="true">${bolt}${spark}${spark}</div>
  ${badge}
</section>`
}
export function heading(label) {
  return `<h2 class="display">${label}${shouts}</h2>`
}
function project(c) {
  return `<article class="card" data-group="${c.group}"${c.hobby?' data-hobby':''}>
    <a class="case-link" href="${c.id}.html">
      <div class="poster">${art(c.art)}<span class="ribbon">${c.topic}</span></div>
      <div class="blurb"><h3>${c.name}</h3><p>${c.summary}</p><span class="read">Read story${streak}</span></div>
    </a>
  </article>`
}
function projects() {
  return `<section id="projects" class="projects block">
    <div class="row-title">${heading('Projects')}<span class="rule">${swish}</span>
      <div class="filters js-only" role="group" aria-label="Filter projects">
        ${['All','Web','Mobile','Hardware','Hobbies'].map(name=>`<button data-filter="${name}" aria-pressed="${name==='All'}">${name}</button>`).join('')}
      </div>
    </div>
    <p class="sr" id="filter-count" aria-live="polite"></p>
    <div class="cards">${chapters.filter(c=>c.group).map(project).join('')}</div>
  </section>`
}

function research() {
  return `<section id="research" class="research block">
    <div class="row-title">${heading('Research')}<span class="rule">${swish}</span></div>
    <div class="research-pair">
    ${chapters.filter(c=>!c.group).map(c=>`<a class="feature bordered" href="${c.id}.html">
      <div class="feature-art">${art(c.art)}</div>
      <div class="feature-copy"><span class="eyeline">${c.topic}</span>
      <h3>${c.name}</h3><p>${c.summary}</p>
      <span class="read">${c.id==='fact'?'Explore the results':'Explore security work'}${streak}</span></div>
    </a>`).join('')}</div>
  </section>`
}

export const timeList = `<ol class="timeline">${timeline.map(([dates,role,info])=>`<li><span>${dates}</span><div><h3>${role}</h3><p>${info}</p></div></li>`).join('')}</ol>`
export const stackList = `<dl class="stack-list">${stacks.map(([key,v])=>`<div><dt>${key}</dt><dd>${v}</dd></div>`).join('')}</dl>`

function profile() {
  return `<section class="block profile" id="about">
    <div class="row-title">${heading('About me')}<span class="rule">${swish}</span></div>
    <div class="origin">
      <div class="intro">
        <div class="workbench">${art('workbench',false,'A laptop and electronics bench overlooking Faisal Mosque and the Margalla Hills.')}</div>
        <p class="eyeline">${icon('pin')}Islamabad, Pakistan</p>
        <h3>From tutoring to building software.</h3>
        <p>I’m Hamzah. Teaching taught me to start with the part someone finds confusing. I still do that when I build software.</p>
        <p>For a driver, it might be a route change. For a sales rep, a hint that comes too late. For me, it’s the question of who gets to approve what an AI system does.</p>
        <p>I’m applying for a master’s in software engineering for Fall 2027. I want to study how we can verify the permissions of the tools we use to check our code.</p>
        <details><summary>Tools and technologies</summary>${stackList}</details>
      </div>
      ${timeList}
    </div>
  </section>`
}

export function footer() {
  return `<footer id="contact" class="wrap contact">
    <div class="sunset bordered">
      ${art('city',false,'Faisal Mosque and the Margalla Hills at sunset in Islamabad, drawn in comic inks.')}
      <div class="contact-note">
        <h2>Let’s talk!${shouts}</h2>
        <div class="address"><a href="mailto:${links.email}">${links.email}</a>
          <button class="js-only copy" data-copy="${links.email}" aria-label="Copy email address" title="Copy email">${icon('copy')}</button><span class="copy-feedback" role="status"></span>
        </div>
        <div class="contact-list">
          <a href="${links.github}">${icon('github')}GitHub</a>
          <a href="${links.linkedin}">${icon('linkedin')}LinkedIn</a>
          <a href="tel:${links.phone.replaceAll(' ','')}">${icon('phone')}${links.phone}</a>
        </div>
      </div>
      <span class="continued">To be continued…</span>
    </div>
    <div class="credits"><a href="#home" class="brand" aria-label="HA! Back to top">${logo}</a>
      <span>Hamzah Ahmad · Islamabad, Pakistan</span>
      <button class="motion js-only" aria-pressed="true">${icon('motion')}<span>Motion on</span></button>
      <a class="top" href="#home">Back to top</a>
    </div>
  </footer>`
}
export const home = () => html('Hamzah Ahmad — Software Engineer & AI Researcher', 'Software projects, computer vision research and electronics from Hamzah Ahmad, a software engineer based in Islamabad, Pakistan.', `${header()}<main class="wrap" id="main">${hero()}${projects()}${research()}${profile()}</main>${footer()}`)
