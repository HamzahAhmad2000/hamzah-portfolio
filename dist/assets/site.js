(() => {
  const $ = (s, root = document) => root.querySelector(s)
  const all = (s, root = document) => [...root.querySelectorAll(s)]
  const html = document.documentElement
  html.classList.add('js')

  const motion = () => html.dataset.motion === 'on'
  const menu = $('.menu')
  const nav = $('#navigation')
  const header = $('.site-hd')
  function menuState(open) {
    menu.setAttribute('aria-expanded', String(open))
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
    nav.classList.toggle('open', open)
  }
  menu.addEventListener('click', () => {
    menuState(!nav.classList.contains('open'))
    if (nav.classList.contains('open')) $('a', nav).focus({preventScroll:true})
  })
  nav.addEventListener('click', () => menuState(false))
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      menuState(false)
      menu.focus({preventScroll:true})
    }
  })
  for (const evt of ['pointerdown', 'focusin']) {
    document.addEventListener(evt, e => {
      if (!nav.contains(e.target) && !menu.contains(e.target)) menuState(false)
    })
  }
  matchMedia('(min-width: 47.01rem)').addEventListener('change', () => menuState(false))

  const sections = all('[data-nav]').map(a => [a, $('#' + a.dataset.nav)]).filter(([,el])=>el)
  const progress = $('.progress')
  let ticking = false
  function scrollState() {
    ticking = false
    document.body.classList.toggle('scrolled', scrollY > 4)
    const max = Math.max(1,html.scrollHeight-innerHeight)
    if (progress) progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY/max)) + ')'
    if (document.body.classList.contains('home')) {
      const threshold = header.offsetHeight + Math.min(90,innerHeight*.17)
      const current = scrollY >= max - 3 ? 'contact' :
        sections.filter(([,el]) => el.getBoundingClientRect().top <= threshold).at(-1)?.[0].dataset.nav
      sections.forEach(([a]) => {
        if (a.dataset.nav === current) a.setAttribute('aria-current','location')
        else a.removeAttribute('aria-current')
      })
    }
  }
  function scrollUpdate() {
    if (!ticking) { ticking = true; requestAnimationFrame(scrollState) }
  }
  window.addEventListener('scroll',scrollUpdate,{passive:true})
  window.addEventListener('resize',scrollUpdate)
  window.addEventListener('pageshow',scrollUpdate)
  scrollState()

  const buttons = all('[data-filter]')
  const cards = all('[data-group]')
  function showGroup(group, animate) {
    let visible=0
    for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset.filter === group))
    for (const card of cards) {
      card.hidden = !(group === 'All' || card.dataset.group === group || (group === 'Hobbies' && card.hasAttribute('data-hobby')))
      if (!card.hidden) {
        card.classList.remove('pending')
        if (animate && motion()) card.animate([
          { transform:'translateY(14px) rotate(-1.2deg)', opacity:.35 },
          { transform:'translateY(0) rotate(0)', opacity:1 }
        ],{duration:265,delay:visible*35,easing:'cubic-bezier(.17,.8,.22,1)',fill:'backwards'})
        visible++
      }
    }
    $('#filter-count').textContent = visible + (visible === 1 ? ' project' : ' projects') + ' shown'
    scrollUpdate()
  }
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') === 'true') return
      showGroup(btn.dataset.filter, true)
      try { history.replaceState({group:btn.dataset.filter}, '') } catch {}
    })
  }
  if (buttons.some(b=>b.dataset.filter===history.state?.group)) showGroup(history.state.group,false)

  // The content is visible by default, including with scripts unavailable.
  if ('IntersectionObserver' in window && motion()) {
    const appear = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.remove('pending')
        appear.unobserve(entry.target)
      }
    }, {rootMargin:'0px 0px 50px'})
    for (const item of all('.card,.feature,.intro,.timeline li,.sunset,.story-block,.extra')) {
      if (item.getBoundingClientRect().top < innerHeight + 30 || item.hidden) continue
      item.classList.add('reveal','pending')
      appear.observe(item)
    }
  }

  const copy = $('[data-copy]')
  let timeout
  copy.addEventListener('click', async () => {
    const status = $('.copy-feedback')
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(copy.dataset.copy)
      else throw new Error('No clipboard API')
      status.textContent = 'Email copied'
    } catch {
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents($('.address a'))
      selection.removeAllRanges()
      selection.addRange(range)
      let ok = false
      try {ok = document.execCommand('copy')} catch {}
      status.textContent = ok ? 'Email copied' : 'Email selected for copying'
      if (ok) selection.removeAllRanges()
    }
    clearTimeout(timeout)
    timeout = setTimeout(()=>status.textContent='',2400)
  })

  for (const link of all('a[href="#home"]')) {
    link.addEventListener('click', e => {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: motion() ? 'smooth' : 'auto' })
      if (location.hash) try { history.replaceState(history.state, '', location.pathname + location.search) } catch {}
    })
  }
})()
