import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,relative} from 'node:path'
import {chapters,pdf,links} from '../source/catalog.mjs'
import {launch,url} from './browser.mjs'

const browser = await launch()
const failures = []
const dist = resolve('dist')
const galleryAssets = new Set()
let anchors=0
async function newPage(options={}) {
  const page = await browser.newPage({
    viewport:{width:1366,height:840}, reducedMotion:'reduce',offline:true,acceptDownloads:true,...options
  })
  page.setDefaultTimeout(5500)
  page.on('pageerror',e=>failures.push([page.url(),e.name,e.message,e.stack]))
  page.on('request',r=>{
    if(options.offline===false && new URL(r.url()).origin==='https://portfolio.invalid')return
    if(/^https?:/.test(r.url()))failures.push('Unexpected network request '+r.url())
  })
  page.on('requestfailed',r=>{ if(!r.failure()?.errorText.includes('ERR_ABORTED'))failures.push([r.url(),r.failure()?.errorText]) })
  return page
}
async function load(page,id,hash='') {
  await page.goto(url(id)+hash)
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
}
async function inspect(page,id) {
  await load(page,id)
  const data=await page.evaluate(async()=>{
    await Promise.all(Array.from(document.images,async img=>{
      if (!img.getAttribute('src')) return
      img.loading='eager'
      await img.decode()
    }))
    return {
      ids:Array.from(document.querySelectorAll('[id]'),el=>el.id),
      urls:Array.from(document.querySelectorAll('a[href],img[src],link[href],script[src]'),el=>el.href||el.src),
      counters:[...document.querySelectorAll('img[src]:not([alt]),img[src=""]')].length,
      families: [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)
    }
  })
  assert(data.families.includes('Display')&&data.families.includes('Sans'),id+' failed to load fonts')
  assert.equal(data.counters,0)
  assert.equal(data.ids.length,new Set(data.ids).size,id+' has duplicate IDs')
  for(const href of new Set(data.urls)){
    const target=new URL(href)
    if(target.protocol!=='file:'){
      assert(['mailto:','https:','tel:'].includes(target.protocol),href)
      continue
    }
    const path=fileURLToPath(target)
    assert(!relative(dist,path).startsWith('..')&&existsSync(path),href)
    if (target.hash && path.endsWith('.html')){
      assert(readFileSync(path,'utf8').includes('id="'+target.hash.slice(1)+'"'),href)
    }
    if (path.endsWith('.pdf'))assert.equal(path,resolve(dist,pdf))
    anchors++
  }
}
const attr = (p,sel,attr)=>p.locator(sel).getAttribute(attr)
const txt = (p,sel)=>p.locator(sel).textContent()
async function getPDF(p) {
  const path = fileURLToPath(await p.locator('.pdf-link').evaluate(a=>a.href))
  assert.equal(path,resolve(dist,pdf))
  assert(readFileSync(path).equals(readFileSync(resolve(dist,pdf))))
  assert.equal((await txt(p,'.pdf-link span')).toUpperCase(),'OPEN PDF')
  const [viewer] = await Promise.all([p.context().waitForEvent('page'),p.locator('.pdf-link').click()])
  await viewer.waitForURL(new URL(pdf,url('index')).href,{waitUntil:'commit'})
  await viewer.close()
}
async function home() {
  const p = await newPage()
  await inspect(p,'index')
  assert.equal(await attr(p,'html','data-motion'),'off')
  await getPDF(p)
  const featured=['ridematch','arduino','fitness']
  assert.equal(await p.locator('.story-slice').count(),featured.length)
  for (const project of featured) {
    await p.locator('.slice-'+project).click()
    await p.waitForURL(url(project))
    await p.goBack()
    await p.waitForURL(url('index'))
  }
  await p.locator('[data-nav=projects]').click()
  await p.waitForURL(url('index')+'#projects')
  for (const [name,n] of [['Hardware',1],['Hobbies',2],['Mobile',2],['Web',3],['All',6]]){
    await p.locator('[data-filter='+name+']').click()
    assert.equal(await p.locator('.card:visible').count(),n)
    if(name==='Hobbies')assert.deepEqual(
      await p.locator('.card:visible a').evaluateAll(as=>as.map(a=>a.getAttribute('href')).sort()),
      ['arduino.html','fitness.html']
    )
    assert.equal(await attr(p,'[data-filter='+name+']','aria-pressed'),'true')
  }
  await p.locator('[data-nav=about]').click()
  await p.locator('summary').click()
  assert.equal(await p.locator('details[open] .stack-list').isVisible(),true)
  await p.locator('[data-nav=contact]').click()
  await p.waitForFunction(()=>window.scrollY > 400)
  await p.locator('.top').click()
  await p.waitForFunction(()=>window.scrollY === 0)
  await p.locator('[data-nav=contact]').click()
  await p.waitForFunction(()=>window.scrollY > 400)
  await p.locator('.top').click()
  await p.waitForFunction(()=>window.scrollY === 0)
  await p.locator('[data-nav=contact]').click()
  await p.locator('[data-copy]').click()
  await p.waitForFunction(()=>document.querySelector('.copy-feedback').textContent.length>0)
  assert.match(await txt(p,'.copy-feedback'),/Email (copied|selected for copying)/)
  assert.equal(await attr(p,'.address a','href'),'mailto:'+links.email)
  await p.locator('.motion').click()
  assert.equal(await attr(p,'html','data-motion'),'on')
  await p.reload()
  assert.equal(await attr(p,'html','data-motion'),'on')
  await p.locator('.motion').click()
  assert.equal(await attr(p,'html','data-motion'),'off')
  await p.locator('.hero-start').click()
  assert.equal(p.url(),url('comic'))
  await p.locator('.back-site').click()
  await p.waitForURL(url('index'))
  await p.close()
  console.log('Homepage navigation, project filters, motion, clipboard and local PDF opening passed.')
}
async function gallery(p,c) {
  const images=p.locator('[data-image]')
  const total=await images.count()
  assert(total>0)
  const focused=images.first()
  await focused.click()
  await p.locator('dialog[open]').waitFor()
  for(let i=0;i<total;i++){
    const href=await images.nth(i).getAttribute('href')
    galleryAssets.add(href.split('/').at(-1))
    const img=p.locator('dialog img')
    await img.evaluate(img=>img.decode())
    assert.equal(await img.getAttribute('src'),new URL(href,url(c.id)).href)
    assert.equal(await txt(p,'.viewer-count'),(i+1)+' / '+total)
    const label=await txt(p,'#viewer-caption')
    assert(label.length>5 && !label.includes('undefined'))
    const button=p.locator('[data-action=zoom]')
    await button.click()
    assert(await p.locator('.viewport.zoomed').isVisible())
    assert.equal(await button.getAttribute('aria-label'),'Fit image')
    await button.click()
    assert.equal(await button.getAttribute('aria-label'),'Zoom in')
    if(i+1<total)await p.keyboard.press('ArrowRight')
  }
  await p.locator('[data-action=next]').click()
  assert.equal(await txt(p,'.viewer-count'),'1 / '+total)
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>!document.documentElement.classList.contains('watching'))
  assert(await focused.evaluate(e=>e===document.activeElement))
}
async function interact(p,c) {
  const output=()=>txt(p,'[data-demo] output')
  if(['routop','close-buddy'].includes(c.id)) {
    for(const expected of [2,3,1]){
      await p.locator('.switch').click()
      assert.equal(await txt(p,'.scene-count'),expected+' / 3')
      assert.equal(await p.locator('.frame:visible').count(),1)
      assert.equal(await txt(p,'.switch span'),expected===3?'Replay':'Next panel')
    }
  }
  if (c.id==='ridematch') {
    for(const [tag,value] of [['Reading','75%'],['Cycling','100%'],['Art','75%'],['Reading','50%'],['Coffee','25%'],['Football','0%']]){
      await p.locator('[data-tag='+tag+']').click()
      assert((await output()).endsWith(value),tag)
    }
  }
  if (c.id==='fitness') {
    await p.locator('#rice').press('End')
    assert.match(await output(),/2 bags.+375 g/)
    await p.locator('#rice').press('Home')
    assert.match(await output(),/1 bag.+425 g/)
  }
  if (c.id==='fact') {
    await p.locator('.hero-fact .btn').click()
    await p.waitForURL(url('fact')+'#publication')
    assert((await txt(p,'.paper-record')).includes(links.doi))
    assert.equal(await attr(p,'.paper-record a:first-child','href'),links.proceedings)
    assert(readFileSync(resolve(dist,'assets/FACT-plus-plus.bib'),'utf8').includes(links.doi))
    for(const [n,score] of [[3,'loses 7.2'],[1,'loses 2.8'],[2,'loses 4.0'],[0,'loses 1.3'],[4,'gains 1.8']]){
      await p.locator('[data-score="'+n+'"]').click()
      assert((await output()).includes(score),await output())
    }
  }
  if(c.id==='arduino'){
    for(let i=1;i<=5;i++){
      await p.locator('[data-pad][aria-pressed=true]').click()
      assert.match(await output(),new RegExp('^'+i+' of 5'))
    }
    assert.match(await output(),/All lit up/)
    await p.locator('.reset').click()
    assert.match(await output(),/^0 of 5/)
  }
}
async function stories() {
  const p=await newPage()
  for(const c of chapters){
    await inspect(p,c.id)
    assert.equal(await p.locator('.story-block').count(),c.pages.length)
    assert.equal(await attr(p,'.reader-end a:first-child','href'),'comic.html#p'+c.pages[0])
    assert.equal(await attr(p,'.reader-end a:last-child','href'),pdf+'#page='+c.pages[0])
    await gallery(p,c)
    await interact(p,c)
    console.log(c.name,'story and gallery passed.')
  }
  assert.deepEqual([...galleryAssets].sort(),readdirSync('dist/assets/images').sort())
  await p.close()
}

async function book() {
  const p=await newPage({reducedMotion:'no-preference'})
  await inspect(p,'comic')
  const turn = async n=>{
    await p.waitForFunction(n=>document.querySelector('.leaf:not([inert])').id==='p'+n,n)
    await p.waitForFunction(()=>!document.querySelector('.turning'))
    assert.equal(await p.locator('.leaf:visible').count(),1)
    assert.equal(await p.locator('.page-pick select').inputValue(),String(n))
  }
  await turn(1)
  assert(await p.locator('.prev').isDisabled())
  await p.locator('.next').click()
  assert((await p.locator('.turning').count())>0)
  await turn(2)
  await p.locator('.contents a[href="#p14"]').click()
  await turn(14)
  assert.equal(await attr(p,'.book-tools .article-link','href'),'fact.html')
  await p.keyboard.press('ArrowRight')
  await turn(15)
  assert.equal(await attr(p,'.book-tools .article-link','href'),'fact.html#results')
  await p.locator('.magnify').click()
  assert.equal(await attr(p,'.magnify','aria-pressed'),'true')
  assert(await p.locator('.scroll-paper').evaluate(e=>e.scrollWidth>e.clientWidth))
  await p.keyboard.press('Escape')
  assert.equal(await attr(p,'.magnify','aria-pressed'),'false')
  if (await p.locator('.expand').isVisible()){
    await p.locator('.expand').click()
    await p.waitForFunction(()=>!!document.fullscreenElement)
    await p.locator('.expand').click()
    await p.waitForFunction(()=>!document.fullscreenElement)
  }
  await p.goBack()
  await turn(14)
  await p.goForward()
  await turn(15)
  await p.locator('.motion').click()
  assert.equal(await attr(p,'html','data-motion'),'off')
  await p.keyboard.press('End')
  assert.equal(await p.locator('.turning').count(),0)
  await turn(20)
  assert(await p.locator('.next').isDisabled())
  await p.locator('#p20 a[href="#p1"]').first().click()
  await turn(1)
  for(const [id,n] of [['ridematch',12],['arduino',18],['fitness',19]]){
    await p.locator('.slice-'+id).click()
    await turn(n)
    await p.keyboard.press('Home')
    await turn(1)
  }
  await p.locator('.mini-panels a[href="#p7"]').click()
  await turn(7)
  await p.keyboard.press('ArrowLeft')
  await turn(6)
  await p.keyboard.press('Home')
  await turn(1)
  for(let n=1;n<=20;n++){
    await p.locator('.page-pick select').selectOption(String(n))
    await turn(n)
    assert(await p.locator('.leaf:visible img').evaluateAll(imgs=>imgs.every(i=>i.naturalWidth>0)))
    const target=await attr(p,'.book-tools .article-link','href')
    const [file,hash]=target.split('#')
    const source=readFileSync(resolve(dist,file),'utf8')
    if(hash) assert(source.includes('id="'+hash+'"'),target)
  }
  await getPDF(p)
  await load(p,'comic','#p17')
  await turn(17)
  await p.locator('.book-tools .article-link').click()
  await p.waitForURL(url('security')+'#verification')
  await p.close()
  console.log('Page turns, jump menu, zoom, fullscreen, history, deep links and article shortcuts passed.')
}


async function swipe(p,x,y,endX){
  const session=await p.context().newCDPSession(p)
  for(const [type,x1] of [['touchStart',x],['touchMove',(x+endX)/2],['touchMove',endX],['touchEnd',0]]){
    await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x1,y}]})
  }
  await session.detach()
}
async function mobile(){
  const p=await newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  await load(p,'index')
  await p.locator('.menu').tap()
  assert.equal(await attr(p,'.menu','aria-expanded'),'true')
  assert(await p.locator('[data-nav=home]').evaluate(e=>document.activeElement===e))
  await p.keyboard.press('Escape')
  assert.equal(await attr(p,'.menu','aria-expanded'),'false')
  await p.locator('.menu').tap()
  await p.locator('[data-nav=projects]').tap()
  assert.equal(await attr(p,'.menu','aria-expanded'),'false')
  await p.locator('[data-filter=Hobbies]').tap()
  assert.equal(await p.locator('.card:visible[data-hobby]').count(),2)
  await p.locator('[data-filter=Hardware]').tap()
  assert.equal(await p.locator('.card:visible').count(),1)
  await p.locator('.card:visible a').tap()
  await p.waitForURL(url('arduino'))
  await p.locator('[data-image]').first().tap()
  await swipe(p,330,360,90)
  await p.waitForFunction(()=>document.querySelector('.viewer-count').textContent==='2 / 2')
  await p.locator('[data-action=close]').tap()
  await p.locator('.reader-end a').first().tap()
  await p.waitForURL(url('comic')+'#p18')
  assert.equal(await p.locator('select').inputValue(),'18')
  await swipe(p,330,304,75)
  await p.waitForURL(url('comic')+'#p19')
  await p.locator('.magnify').tap()
  await p.locator('body.zoomed').waitFor()
  assert(await p.locator('.scroll-paper').evaluate(e=>e.scrollWidth>e.clientWidth))
  await p.locator('.magnify').tap()
  await p.locator('body:not(.zoomed)').waitFor()
  await p.locator('.pocket a').tap()
  await p.waitForURL(url('fitness'))
  await load(p,'fact','#results')
  for(const row of await p.locator('.scores tbody tr').all()){
    assert.equal(await row.locator('td[data-field]').count(),5)
    assert.equal(await row.locator('td').last().evaluate(td=>td.getBoundingClientRect().right<=innerWidth),true)
  }
  await p.close()
  console.log('Phone navigation, touch gestures, zoom, article links and comparison tables passed.')
}

async function publishedBuild(){
  // Provide a simulated origin inside Chromium, with no network or external server.
  const p = await newPage({offline:false})
  const host='https://portfolio.invalid/'
  await p.route('**/*',async route=>{
    const u = new URL(route.request().url())
    if(u.origin+'/'!==host) return route.abort()
    const file = resolve(dist,'.'+u.pathname)
    if(relative(dist,file).startsWith('..') || !existsSync(file)) return route.fulfill({status:404,body:''})
    await route.fulfill({path:file})
  })
  await p.goto(host+'index.html')
  const size=readFileSync(resolve(dist,pdf)).length
  for (const id of ['index','comic']){
    const a=p.locator('.pdf-link')
    assert.equal(await a.getAttribute('download'),'')
    assert.equal(await a.getAttribute('href'),pdf)
    const bytes=await a.evaluate(async e=> {
      const data=await (await fetch(e.href)).arrayBuffer()
      const digest=await crypto.subtle.digest('SHA-256',data)
      return [data.byteLength,Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')]
    })
    assert.deepEqual(bytes,[size,createHash('sha256').update(readFileSync(resolve(dist,pdf))).digest('hex')])
    if (id==='index') {
      await p.locator('.motion').click()
      await p.locator('.hero-start').click()
      await p.waitForURL(host+'comic.html')
      assert.equal(await attr(p,'html','data-motion'),'on')
      await p.evaluate(async()=>{
        await Promise.all(document.getAnimations().filter(a=>a.animationName==='open-issue').map(a=>a.finished))
      })
    }
  }
  await p.close()
  console.log('Same-origin PDF link, complete payload and shared motion preference passed.')
}
async function noScript(){
  const p=await newPage({javaScriptEnabled:false})
  await p.goto(url('index'))
  assert.equal(await p.locator('.card:visible').count(),6)
  assert.equal(await p.locator('.filters').isVisible(),false)
  assert.equal(await p.locator('#navigation').isVisible(),true)
  await p.goto(url('comic'))
  assert.equal(await p.locator('.leaf:visible').count(),20)
  assert.equal(await p.locator('.controls').isVisible(),false)
  await p.goto(url('routop'))
  assert.equal(await p.locator('.story-block:visible').count(),4)
  assert.equal(await p.locator('[data-image]:visible').count(),4)
  await p.close()
  console.log('Core information remains available without JavaScript.')
}
try {
  await home()
  await stories()
  await book()
  await mobile()
  await publishedBuild()
  await noScript()
  assert.deepEqual(failures,[])
  console.log('Passed', anchors,'local link and resource checks. All',galleryAssets.size,'source images opened.')
} finally {await browser.close()}
