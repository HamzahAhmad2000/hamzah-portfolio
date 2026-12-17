(() => {
  const $ = s => document.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const leaves = all('.leaf')
  const paper = $('.paper-stack')
  const book = $('.bound')
  const desk = $('.desk')
  const viewport = $('.scroll-paper')
  const picker = $('.page-pick select')
  const prev = $('.flip.prev'), next = $('.flip.next')
  const magnify = $('.magnify'), expand = $('.expand')
  const html = document.documentElement
  const pocket = $('.pocket')
  const size = leaves[0].getBoundingClientRect()
  let current = 0, zoomed = false, animation = null
  const fromHash = () => {
    const n = Number(location.hash.match(/^#p(\d+)$/)?.[1])
    return n > 0 && n <= leaves.length ? n : 1
  }
  const motion = () => html.dataset.motion === 'on'
  function fitPage() {
    const pad = parseFloat(getComputedStyle(viewport).paddingLeft)
    const note = pocket.offsetHeight ? pocket.offsetHeight + parseFloat(getComputedStyle(desk).rowGap) : 0
    const maxWidth = desk.clientWidth - 2 * pad
    const maxHeight = desk.clientHeight - 2 * pad - note
    const fit = Math.max(.1, Math.min(maxWidth / size.width, maxHeight / size.height))
    const scale = zoomed ? Math.max(1.1, fit*1.8) : fit
    paper.style.width = size.width * scale + 'px'
    paper.style.height = size.height * scale + 'px'
    book.style.transform = 'scale('+scale+')'
    viewport.style.touchAction = zoomed ? 'auto' : 'pan-y pinch-zoom'
  }
  function zoom(on, x, y) {
    zoomed = on
    document.body.classList.toggle('zoomed',on)
    const label = on ? 'Fit page' : 'Zoom in'
    magnify.setAttribute('aria-label',label)
    magnify.setAttribute('aria-pressed',String(on))
    magnify.title = label
    magnify.querySelector('span').textContent = label
    fitPage()
    viewport.scrollTo({
      left: on && x ? x*paper.offsetWidth - viewport.clientWidth/2 : 0,
      top: on && y ? y*paper.offsetHeight - viewport.clientHeight/2 : 0,
      behavior:'instant'
    })
  }
  function settle() {
    if (!animation) return
    animation.cancel()
    animation = null
    book.classList.remove('rewinding')
    leaves.forEach((leaf,i) => {
      leaf.classList.remove('turning')
      leaf.hidden = current !== i+1
    })
  }
  function show(n, push=false) {
    if (n===current || n<1 || n>leaves.length) return
    settle()
    const last = leaves[current-1], page = leaves[n-1]
    const focusWithin = last?.contains(document.activeElement)
    const forward = n > current
    const animate = last && motion() && !zoomed && book.animate
    current = n
    if (push) {
      try { history.pushState({n},'', '#p'+n) }
      catch { location.hash = 'p'+n }
    }
    leaves.forEach((leaf,i)=>{
      const active = i===n-1
      leaf.hidden = !active && !(animate && leaf===last)
      leaf.inert = !active
      if (Math.abs(i+1-n)<=1) for (const img of leaf.querySelectorAll('img')) img.loading='eager'
    })
    const option = picker.options[n-1]
    picker.value = String(n)
    $('.page-num').textContent = String(n).padStart(2,'0')+' / '+leaves.length
    $('.current-title').textContent = option.dataset.title
    $('.turn-status').textContent = 'Page '+n+' of '+leaves.length+'. '+option.dataset.title
    document.title = option.dataset.title+' · Issue 01 — Hamzah Ahmad'
    $('.pocket h2').textContent = option.dataset.title
    $('.pocket p').textContent = option.dataset.description
    for (const a of all('.article-link')) {
      a.href = option.dataset.href
      a.textContent = option.dataset.action
    }
    prev.disabled = n===1
    next.disabled = n===leaves.length
    zoom(false)
    if (focusWithin) viewport.focus({preventScroll:true})
    if (animate) {
      const sheet = forward ? last : page
      book.classList.toggle('rewinding',!forward)
      sheet.classList.add('turning')
      animation = sheet.animate([
        { transform:'rotateY(0deg)' },
        { transform:'rotateY(-26deg)', offset:.32 },
        { transform:'rotateY(-72deg)', offset:.76 },
        { transform:'rotateY(-105deg)' }
      ],{duration:420, direction:forward?'normal':'reverse',easing:'cubic-bezier(.38,.06,.32,1)',fill:'both'})
      animation.onfinish = settle
    }
    // Wait until after layout so an incoming #pN anchor cannot pan a scaled page.
    requestAnimationFrame(()=>{ if(!zoomed) viewport.scrollTo(0,0) })
  }
  document.body.classList.add('ready')
  show(fromHash())
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.addEventListener('popstate',()=>show(fromHash()))
  window.addEventListener('hashchange',()=>show(fromHash()))
  window.addEventListener('resize',fitPage)
  document.fonts.ready.then(fitPage)
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(fitPage)
    observer.observe(desk)
    observer.observe(pocket)
  }
  $('.motion').addEventListener('click',settle)
  $('.contents-link').addEventListener('click',()=>{ if(current===2) zoom(false); else show(2,true) })
  prev.addEventListener('click',()=>show(current-1,true))
  next.addEventListener('click',()=>show(current+1,true))
  picker.addEventListener('change',()=>show(Number(picker.value),true))
  magnify.addEventListener('click',()=>{settle();zoom(!zoomed)})
  if (document.fullscreenEnabled && html.requestFullscreen) {
    expand.hidden = false
    expand.addEventListener('click',async()=>{
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await html.requestFullscreen()
      } catch { expand.hidden = true }
    })
    document.addEventListener('fullscreenchange',()=>{
      const label = document.fullscreenElement ? 'Exit full screen' : 'Full screen'
      expand.setAttribute('aria-label',label)
      expand.title = label
      expand.querySelector('span').textContent = label
      fitPage()
    })
  }
  book.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    const a = e.target.closest('a')
    if (a?.getAttribute('href').startsWith('#p')){
      e.preventDefault()
      show(Number(a.hash.slice(2)),true)
    }
  })
  book.addEventListener('dblclick',e=>{
    if (e.target.closest('a')) return
    e.preventDefault()
    settle()
    const b = paper.getBoundingClientRect()
    zoom(!zoomed,(e.clientX-b.x)/b.width,(e.clientY-b.y)/b.height)
  })
  document.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey || e.target===picker) return
    if (e.key==='Escape' && zoomed) { zoom(false);return }
    if (zoomed && e.key.startsWith('Arrow')) return
    if (e.key===' ' && e.target.closest('a,button')) return
    const map = {
      ArrowLeft:current-1, ArrowRight:current+1, PageUp:current-1, PageDown:current+1,
      Home:1, End:leaves.length, ' ':current+(e.shiftKey?-1:1)
    }
    if (Object.hasOwn(map,e.key)) {
      e.preventDefault()
      show(map[e.key],true)
    }
  })
  // Mobile browsers may consume the first native click after a fast swipe.
  // A stationary, single-finger tap on a toolbar button has one action.
  const controls = $('.controls')
  let tap
  controls.addEventListener('touchstart', e=>{
    const button = e.target.closest('button:enabled')
    tap = button && e.touches.length===1 ? {button,start:e.touches[0]} : null
  },{passive:true})
  controls.addEventListener('touchcancel',()=>{tap=null},{passive:true})
  controls.addEventListener('touchend',e=>{
    const last=tap
    tap=null
    if (!last || !e.cancelable || e.touches.length || e.defaultPrevented) return
    const {clientX:x,clientY:y}=e.changedTouches[0]
    if (Math.hypot(x-last.start.clientX,y-last.start.clientY)>10) return
    if (!last.button.contains(document.elementFromPoint(x,y))) return
    e.preventDefault()
    last.button.click()
  },{passive:false})

  let swipe
  desk.addEventListener('touchstart',e=>{
    swipe = !zoomed && e.touches.length===1 && (window.visualViewport?.scale??1)===1 ? e.touches[0] : null
  },{passive:true})
  desk.addEventListener('touchcancel',()=>{swipe=null},{passive:true})
  desk.addEventListener('touchend',e=>{
    if (!swipe || zoomed) return
    const dx=e.changedTouches[0].clientX-swipe.clientX, dy=e.changedTouches[0].clientY-swipe.clientY
    swipe=null
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5) {
      if (e.cancelable) e.preventDefault()
      show(current+(dx<0?1:-1),true)
    }
  },{passive:false})
})()
