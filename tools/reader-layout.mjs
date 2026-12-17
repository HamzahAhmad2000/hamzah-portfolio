import {launch,url} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const sizes=[[320,480],[320,568],[344,750],[360,780],[375,667],[384,752],[385,816],[390,844],[400,812],[401,812],[412,914],[430,560],[430,932],[480,728],[540,690],[592,845],[593,842],[640,960],[768,1024],[820,1180],[834,1194],[1024,1366],[480,320],[560,335],[610,390],[690,420],[740,360],[844,390],[912,412],[1024,476],[1024,768],[1056,760],[1057,768],[1100,812],[1200,793],[1280,720],[1440,980],[1920,1080]]
const problems=[]
const browser=await launch()
try {
 const page=await browser.newPage({reducedMotion:'reduce'})
 page.on('pageerror',e=>problems.push(e.message))
 await page.goto(url('comic'))
 await page.evaluate(async()=>{
   await document.fonts.ready
   await Promise.all(Array.from(document.images,img=>{img.loading='eager';return img.decode()}))
 })
 for (const [width,height] of sizes) {
   await page.setViewportSize({width,height})
   const issues = await page.evaluate(async()=>{
     const result=[]
     const inside = (el, bounds) => {
       if (el.width<=0) return true
       return el.left>=bounds.left-1 && el.right<=bounds.right+1 && el.top>=bounds.top-1 && el.bottom<=bounds.bottom+1
     }
     const rect = s=>document.querySelector(s).getBoundingClientRect()
     const screen={left:0,top:0,right:innerWidth,bottom:innerHeight}
     const select=document.querySelector('select')
     const print=(el)=>[el.className,Math.round(el.getBoundingClientRect().x),Math.round(el.getBoundingClientRect().right)]
     for(let n=1;n<=20;n++) {
       select.value=n
       select.dispatchEvent(new Event('change'))
       if (n===1) await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
       if(document.documentElement.scrollWidth>innerWidth) result.push([n,'Wide',document.documentElement.scrollWidth])
       if(!inside(rect('.paper-stack'),rect('.desk')))result.push([n,'Page bounds'])
       if(!inside(rect('.pocket'),rect('.desk')))result.push([n,'Description bounds'])
       if(rect('.pocket').width && rect('.pocket').top<rect('.paper-stack').bottom) result.push([n,'Article panel collision'])
       const list=[...document.querySelectorAll('.controls button, .controls a, .page-pick, .book-tools a, .pocket a')].filter(el=>el.offsetWidth)
       for(let i=0;i<list.length;i++){
         const el = list[i], pos=el.getBoundingClientRect()
         if(!inside(pos,screen)) result.push([n,'Off screen',print(el)])
         for(const other of list.slice(i+1)) {
           const box=other.getBoundingClientRect()
           if(pos.right>box.left+1&&pos.left<box.right-1&&pos.bottom>box.top+1&&pos.top<box.bottom-1)result.push([n,'Overlap',print(el),print(other)])
         }
       }
     }
     return result
   })
   if (issues.length) problems.push({width,height,issues})
 }
}finally{await browser.close()}
writeFileSync('.build/reader-layout.json',JSON.stringify(problems,null,2))
console.log('Checked all 20 pages at',sizes.length,'sizes,',problems.length,'sizes with issues.')
for(const p of problems)console.log(p.width,p.height,p.issues?.length,p.issues?.[0]??p)
if (problems.length)process.exitCode=1
