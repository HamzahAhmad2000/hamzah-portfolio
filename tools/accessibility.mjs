import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {launch,url} from './browser.mjs'
import {chapters} from '../source/catalog.mjs'
const lib = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const browser = await launch()
const problems = []
const rules = ['wcag2a','wcag2aa','wcag21a','wcag21aa']
async function check(page,id,width) {
  const issues = await page.evaluate(async rules=>{
    const result = await window.axe.run(document,{runOnly:{type:'tag',values:rules},resultTypes:['violations']})
    return result.violations.map(({impact,id,help,nodes})=>({id,impact,help,nodes:nodes.map(n=>[n.target,n.failureSummary])}))
  },rules)
  if (issues.length) {
    console.log(id,width,issues.map(i=>[i.id,i.nodes.length,i.nodes[0][0]]))
    problems.push({id,width,issues})
  }
}
try{
  for (const id of ['index',...chapters.map(c=>c.id),'comic']){
    const page = await browser.newPage({reducedMotion:'reduce'})
    await page.goto(url(id))
    await page.addScriptTag({path:lib})
    await page.evaluate(()=>document.fonts.ready)
    for (const width of [1366,390]){
      await page.setViewportSize({width,height:840})
      await check(page,id,width)
      if (id==='index' && width===390) {
        await page.click('.menu')
        await check(page,'navigation',width)
        await page.keyboard.press('Escape')
      }
      if (id==='fact' && width===390){
        await page.locator('[data-image]').first().click()
        await check(page,'gallery',width)
        await page.keyboard.press('Escape')
      }
      if (id==='comic' && width===1366) {
        for(let n=2;n<=20;n++){
          await page.locator('.page-pick select').selectOption(String(n))
          await check(page,'comic#p'+n,width)
        }
        await page.locator('.page-pick select').selectOption('1')
      }
    }
    await page.close()
  }
}finally{await browser.close()}
writeFileSync('.build/accessibility.json',JSON.stringify(problems,null,2))
console.log('Accessibility scan found issues in',problems.length,'views')
if(problems.length)process.exitCode=1
