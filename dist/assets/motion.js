(() => {
  const $ = (s, root = document) => root.querySelector(s)
  const html = document.documentElement
  // Browsers treat file: links as separate origins and ignore download.
  // In an extracted ZIP, open the bundled file with the local PDF viewer.
  if (location.protocol === 'file:') {
    const pdf = $('.pdf-link')
    pdf.removeAttribute('download')
    pdf.target = '_blank'
    pdf.rel = 'noopener'
    $('span',pdf).textContent = 'Open PDF'
  }
  // Respect the operating system until the reader makes an explicit choice.
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const toggle = $('.motion')
  let manual
  try { manual = localStorage.getItem('portfolio-motion') } catch {}
  const motion = () => html.dataset.motion === 'on'
  function syncMotion() {
    const on = manual ? manual === 'on' : !preference.matches
    html.dataset.motion = on ? 'on' : 'off'
    $('span', toggle).textContent = on ? 'Motion on' : 'Motion off'
    toggle.setAttribute('aria-pressed', String(on))
    toggle.setAttribute('aria-label', on ? 'Motion on' : 'Motion off')
  }
  toggle.addEventListener('click', () => {
    manual = motion() ? 'off' : 'on'
    try { localStorage.setItem('portfolio-motion', manual) } catch {}
    syncMotion()
  })
  syncMotion()
  // A local entrance works across origins and when opening the ZIP.
  if (motion() && !document.body.classList.contains('home')) {
    html.classList.add('entering')
    const endEntrance = e => {
      if (e.animationName!=='open-issue' && e.animationName!=='panel-in') return
      html.classList.remove('entering')
      document.removeEventListener('animationend',endEntrance)
      document.removeEventListener('animationcancel',endEntrance)
    }
    document.addEventListener('animationend',endEntrance)
    document.addEventListener('animationcancel',endEntrance)
  }
  preference.addEventListener('change', syncMotion)
  window.addEventListener('pageshow', () => {
    try { manual = localStorage.getItem('portfolio-motion') } catch {}
    syncMotion()
  })
})()
