import {launch,url} from './browser.mjs'
import {chapters} from '../source/catalog.mjs'
import {writeFileSync} from 'node:fs'

const browser = await launch()
const problems=[]
const widths=[320,360,390,412,449,490,570,640,641,688,752,753,768,864,928,929,968,1024,1088,1089,1180,1280,1440,1920]
async function audit(id) {
  const page = await browser.newPage({reducedMotion:'reduce'})
  page.on('pageerror',e=>problems.push({id,error:e.message}))
  await page.goto(url(id))
  await page.evaluate(async()=>{
    await document.fonts.ready
    for (const pic of document.images) if (pic.hasAttribute('src')) pic.loading='eager'
    await Promise.all([...document.images].filter(img=>img.getAttribute('src')).map(img=>img.decode()))
  })
  for (const width of widths) {
    await page.setViewportSize({width,height:880})
    const issues = await page.evaluate(()=>{
      const output = []
      const name = el=>[el.nodeName,el.className?.baseVal||el.className||el.id,el.textContent.slice(0,22)].join(' ')
      if(document.documentElement.scrollWidth>innerWidth) output.push('Document width '+document.documentElement.scrollWidth)
      const queried = 'h1,h2,h3,.byline,.site-hd nav,.address,.hero,.cover-type,.story-hero,.frame,.intro,.caption,.photo,.menu,.extra,.table-wrap,.contact-note,.timeline,.inner,.story-body,.paired,.gallery,.btn,.card,.feature,.choices,.steps li,.scene-strip,.meter,.blurb,.tools-used,.display,.filters,td,th,output'
      for(const el of document.querySelectorAll(queried)){
        if(el.offsetWidth<=0 || el.closest('thead')?.clientWidth===1)continue
        const bounds = el.getBoundingClientRect()
        if (bounds.left < -1 || bounds.right > innerWidth+1) output.push([name(el),'outside',Math.floor(bounds.left),Math.ceil(bounds.right)])
        if(el.scrollWidth>el.clientWidth+2&&!el.matches('.display,.hero,.mast,.story-hero,.cover-type,.meter,.intro,h1,h2,h3,.extra'))output.push([name(el),'wide',el.scrollWidth-el.clientWidth])
        if(el.matches('.hero,.story-hero')&&el.scrollHeight>el.clientHeight+2)output.push([name(el),'tall',el.scrollHeight-el.clientHeight])
      }
      const find=s=>document.querySelector(s)?.getBoundingClientRect()
      const cover=find('.hero')
      if (cover) {
        const buttons=[...document.querySelectorAll('[data-filter]')].map(b=>b.getBoundingClientRect())
        if (buttons.at(-1).top>buttons[0].bottom) output.push('Filter buttons wrap')
        const balloon=find('.hero .speech'),panel=find('.slice-ridematch .panel-name')
        if(innerWidth<=640 && balloon.right>panel.left-1)output.push('Cover labels too close')
        for (const el of document.querySelectorAll('.story-slice')){
          const r=el.querySelector('.panel-name').getBoundingClientRect()
          if (r.left < cover.left || r.right > cover.right)output.push('Clipped panel name')
        }
      }
      if (cover && widthCheck()){
        const icons=find('.hero-actions'),slash=find('.hero .picture')
        const edge=slash.x + (widthLimit() ? .13:.177)*slash.width*(1-(icons.top+icons.height/2 -slash.top)/slash.height)
        if(icons.right>edge+4)output.push(['Hero actions reach illustration',icons.right-edge])
      }
      function widthCheck(){return innerWidth>640}
      function widthLimit(){return innerWidth<=752}
      if(find('.copy').right>find('.contact-note').right) output.push('Email control crosses edge')
      return output
    })
    if(issues.length) problems.push({id,width,issues})
  }
  await page.close()
  console.log('Checked',id,'at',widths.length,'widths')
}
try {
  const pending=['index',...chapters.map(c=>c.id)]
  await Promise.all([1,2].map(async()=>{while (pending.length) await audit(pending.shift())}))
  writeFileSync('.build/layout.json',JSON.stringify(problems,null,2))
  console.log(problems.length,'page/width combinations to inspect')
  if(problems.length)process.exitCode=1
} finally {await browser.close()}
