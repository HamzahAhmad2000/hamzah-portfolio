(() => {
  const $ = (s, root=document) => root.querySelector(s)
  const all = (s, root=document) => [...root.querySelectorAll(s)]
  const motion = () => document.documentElement.dataset.motion === 'on'
  const pop = el => {
    if (motion()) el.animate([{ transform:'scale(.94)' }, { transform:'scale(1.02)',offset:.7 }, { transform:'scale(1)' }],{duration:250})
  }
  const select = (items,selected) => items.forEach(el=>el.setAttribute('aria-pressed',String(el===selected)))

  // A normal link still opens the full asset if dialog support is unavailable.
  const viewer = $('.viewer')
  const viewport = $('.viewport')
  const image = $('img',viewer)
  const toggleZoom = $('[data-action=zoom]')
  const gallery = all('[data-image]')
  let position = 0
  let lastFocus
  function setZoom(on) {
    viewport.classList.toggle('zoomed',on)
    viewer.classList.toggle('large',on)
    toggleZoom.setAttribute('aria-label',on?'Fit image':'Zoom in')
    viewport.scrollTo({top:0,left:on?(viewport.scrollWidth-viewport.clientWidth)/2:0,behavior:'instant'})
  }
  function show(n) {
    position = (n+gallery.length)%gallery.length
    const link = gallery[position]
    const thumb = $('img',link)
    image.src=link.href
    image.alt=thumb.alt
    $('#viewer-caption').textContent = link.nextElementSibling.innerText.replaceAll('\n',' · ')
    $('.viewer-count').textContent = (position+1)+' / '+gallery.length
    setZoom(false)
    if (motion()) image.animate([{opacity:.65,translate:'0 6px'},{opacity:1,translate:'0'}],{duration:200})
  }
  if (viewer.showModal) {
    gallery.forEach((link,i)=>link.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      lastFocus=link
      if (!viewer.open) viewer.showModal()
      document.documentElement.classList.add('watching')
      show(i)
      $('[data-action=close]').focus()
    }))
    for (const action of ['prev','next']) {
      const button = $('[data-action='+action+']')
      button.disabled=gallery.length<2
      button.addEventListener('click',()=>show(position+(action==='next'?1:-1)))
    }
    $('[data-action=close]').addEventListener('click',()=>viewer.close())
    toggleZoom.addEventListener('click',()=>setZoom(!viewer.classList.contains('large')))
    image.addEventListener('click',e=>{
      const before=image.getBoundingClientRect()
      const x=(e.clientX-before.left)/before.width
      const y=(e.clientY-before.top)/before.height
      setZoom(!viewer.classList.contains('large'))
      if(viewer.classList.contains('large')){
        viewport.scrollTo({left:x*image.clientWidth-viewport.clientWidth/2,top:y*image.clientHeight-viewport.clientHeight/2,behavior:'instant'})
      }
    })
    viewer.addEventListener('keydown',e=>{
      if (viewer.classList.contains('large')) return
      if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault()
        show(position+(e.key==='ArrowLeft'?-1:1))
      }
    })
    viewer.addEventListener('close',()=>{
      document.documentElement.classList.remove('watching')
      lastFocus?.focus({preventScroll:true})
    })
    viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
    let swipe
    viewport.addEventListener('touchstart', e=>{
      swipe=!viewer.classList.contains('large')&&e.touches.length===1?e.touches[0]:null
    },{passive:true})
    viewport.addEventListener('touchend', e=>{
      if(!swipe) return
      const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
      if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)show(position+(dx<0?1:-1))
      swipe=null
    },{passive:true})
  }

  for (const root of all('[data-demo]')) {
    const out = $('output',root)
    const panel = root.dataset.demo
    if (panel==='scenes') {
      const slides=all('.frame',root)
      let active=0
      $('.switch',root).addEventListener('click',()=>{
        slides[active].hidden=true
        active=(active+1)%slides.length
        slides[active].hidden=false
        $('.scene-count',root).textContent=(active+1)+' / '+slides.length
        $('.switch span',root).textContent=active===slides.length-1?'Replay':'Next panel'
        pop($('.balloon',slides[active]))
      })
    }
    if(panel==='interest') {
      const reference=new Set(['Football','Coffee','Reading'])
      const options=all('[data-tag]',root)
      for(const btn of options) btn.addEventListener('click',()=>{
        btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'))
        const selected=options.filter(el=>el.getAttribute('aria-pressed')==='true').map(el=>el.dataset.tag)
        const common=selected.filter(t=>reference.has(t)).length
        const count=new Set([...reference,...selected]).size
        const percent=Math.round(common*100/count)
        $('.meter span',root).style.width=percent+'%'
        out.textContent=common+' shared ÷ '+count+' distinct '+(Number.isInteger(common*100/count)?'= ':'≈ ')+percent+'%'
      })
    }
    if(panel==='result') {
      const options=all('[data-score]',root)
      for(const btn of options) btn.addEventListener('click',()=>{
        select(options,btn)
        const metric=Number(btn.dataset.score)
        const values=all('[data-values]',root).map(el=>{
          const v=el.dataset.values.split(',')[metric]
          $('.meter span',el).style.width=v+'%'
          $(':scope > span',el).textContent=v+(metric===4?'%':'')
          return Number(v)
        })
        const change=values[1]-values[0]
        out.textContent='FACT++ '+(change>=0?'gains ':'loses ')+Math.abs(change).toFixed(1)+(metric===4?' percentage points in frame accuracy.':' points on '+btn.textContent+'.')
      })
    }
    if(panel==='lights') {
      const pads=all('[data-pad]',root)
      let count=0,active=4
      const reset=$('.reset',root)
      const render=()=>{
        select(pads,pads[active])
        out.textContent=count===5?'5 of 5. All lit up!':count+' of 5 lights'
        reset.textContent=count===5?'Play again':'Start over'
      }
      pads.forEach((pad,i)=>pad.addEventListener('click',()=>{
        if (active!==i || count===5) return
        count++
        active=count===5?-1:(active+1+Math.floor(Math.random()*8))%9
        render()
        if(count<5)pop(pads[active])
        else {pop(out); reset.focus({preventScroll:true})}
      }))
      reset.addEventListener('click',()=>{count=0;active=4;render();pads[active].focus({preventScroll:true})})
    }
    if(panel==='rice'){
      const rice=$('#rice',root)
      rice.addEventListener('input',()=>{
        const needed=875+7*Number(rice.value)-300
        const bags=Math.ceil(needed/1000)
        $('label b',root).textContent=rice.value+' g'
        rice.setAttribute('aria-valuetext',rice.value+' grams')
        out.textContent='Buy '+bags+(bags===1?' bag.':' bags.')+' After seven meals, '+(bags*1000-needed)+' g will remain.'
      })
    }
  }
})()
