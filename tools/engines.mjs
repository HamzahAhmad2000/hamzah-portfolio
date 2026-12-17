import {firefox,webkit} from 'playwright-core'
import {launch,url} from './browser.mjs'
import {existsSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,relative} from 'node:path'
import {chapters} from '../source/catalog.mjs'
import assert from 'node:assert/strict'

const root=resolve('dist')
const host='https://portfolio.invalid/'
const problems=[]
const engines=process.argv.slice(2)
const sizes=[[1440,944],[820,1090],[390,844],[320,568]]
mkdirSync('.build',{recursive:true})
for(const name of engines.length?engines:['chromium','firefox','webkit']){
  const browser=name==='chromium'?await launch():await ({firefox,webkit})[name].launch()
  console.log('Checking',name,browser.version())
  try {
    const p=await browser.newPage({reducedMotion:'reduce'})
    p.setDefaultTimeout(10000)
    p.on('pageerror',e=>problems.push([name,'script',e.message]))
    await p.route('**/*',route=>{
      const u=new URL(route.request().url())
      const path=resolve(root,'.'+u.pathname)
      if(u.origin+'/'!==host || relative(root,path).startsWith('..') || !existsSync(path))return route.abort()
      return route.fulfill({path})
    })
    for (const id of ['index',...chapters.map(c=>c.id),'comic']){
      await p.goto(host+id+'.html')
      await p.evaluate(async()=>{
        await document.fonts.ready
        await Promise.all(Array.from(document.querySelectorAll('img[src]'),el=>{el.loading='eager';return el.decode()}))
      })
      for (const [width,height] of sizes){
        await p.setViewportSize({width,height})
        const issues=await p.evaluate(async id=>{
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
          const trouble=[]
          const rect=s=>document.querySelector(s).getBoundingClientRect()
          if(!document.fonts.check('24px Display')||!document.fonts.check('18px Sans'))trouble.push('Fonts')
          if(document.documentElement.scrollWidth>innerWidth+1)trouble.push('Overflow '+document.documentElement.scrollWidth)
          if(id==='comic'){
            const select=document.querySelector('select')
            for(let n=1;n<=20;n++){
              select.value=String(n)
              select.dispatchEvent(new Event('change'))
              const paper=rect('.paper-stack'), space=rect('.desk')
              if(paper.left<0||paper.right>innerWidth+1||paper.top<space.top-1||paper.bottom>space.bottom+1)trouble.push([n,'Outside reader'])
              const leaf=document.querySelector('#p'+n)
              if(leaf.scrollHeight>leaf.offsetHeight+1)trouble.push([n,'Height'])
              const footer=leaf.querySelector('footer').getBoundingClientRect()
              const elements=[...leaf.querySelectorAll('.book-main h3,.book-main p,.book-main figure,.book-main .book-contact,.book-main table,.book-main .stack-list,.book-main aside,.book-main .figures')]
              const max=Math.max(...elements.map(el=>el.getBoundingClientRect().bottom))
              const scale=paper.width/leaf.offsetWidth
              if((footer.top-max)/scale <5)trouble.push([n,'Footer gap',Math.round((footer.top-max)/scale)])
            }
          }else{
            if(rect('.copy').right>rect('.contact-note').right+1)trouble.push('Email')
            for(const el of document.querySelectorAll('.hero,.story-hero,.blurb,.tools-used,.story-block,.site-hd .inner,.row-title,.filter,.sunset,.table-wrap,.site-hd nav')){
              if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+3&&!el.matches('.story-hero,.hero,.sunset'))trouble.push([el.className,el.scrollWidth-el.clientWidth])
            }
          }
          return trouble
        },id)
        if(issues.length)problems.push([name,id,width,issues])
        if(width===390&&['index','fact','comic'].includes(id))await p.screenshot({path:'.build/'+name+'-'+id+'.png'})
      }
      if(id==='index'){
        await p.locator('.menu').click()
        await p.locator('[data-nav=projects]').click()
        await p.locator('[data-filter=Mobile]').click()
        assert.equal(await p.locator('.card:visible').count(),2)
      } else if(id==='comic'){
        await p.locator('.contents-link').click()
        await p.locator('.next').click()
        assert.equal(await p.locator('select').inputValue(),'3')
        await p.locator('.magnify').click()
        assert.equal(await p.locator('.magnify').getAttribute('aria-pressed'),'true')
        await p.locator('.magnify').click()
        await p.locator('.motion').click()
        await p.locator('.next').click()
        await p.locator('.turning').waitFor({state:'detached'})
        assert.equal(await p.locator('.leaf:visible').count(),1)
      } else if(id==='security'){
        await p.locator('[data-image]').first().click()
        await p.locator('[data-action=next]').click()
        await p.locator('[data-action=zoom]').click()
        await p.locator('[data-action=close]').click()
        assert.equal(await p.locator('dialog').isVisible(),false)
      }
    }
    // File access can follow different font policies from the hosted build.
    await p.unroute('**/*')
    await p.goto(url('index'))
    const loaded=await p.evaluate(async()=>{await document.fonts.ready;return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)})
    if(!loaded.includes('Display')||!loaded.includes('Sans'))problems.push([name,'Local fonts',loaded])
    await p.close()
    console.log(name,'checked 10 documents at',sizes.length,'sizes.')
  }finally{await browser.close()}
}
writeFileSync('.build/engines-'+(engines.join('-')||'all')+'.json',JSON.stringify(problems,null,2))
if(problems.length){console.log(JSON.stringify(problems).slice(0,1250));process.exitCode=1}
else console.log('Cross-browser checks passed.')
