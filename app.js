const get=s=>document.querySelector(s)
const params=new URLSearchParams(location.search)
const saved=new Set(JSON.parse(localStorage.getItem('findfolk')||'[]'))
const grid=get('.grid'), search=get('input'), sort=get('select')
const cards=[...document.querySelectorAll('.grid article')]
const onlySaved=params.has('saved')
let category=params.get('category')||'0'
if(!Array.from(document.querySelectorAll('[data-cat]')).some(b=>b.dataset.cat===category))category='0'
function render(){
  const visible=cards.filter(card=>(category==='0'||category===card.dataset.category)
    && (!onlySaved||saved.has(card.dataset.product))
    && (card.textContent+' '+card.dataset.search).toLowerCase().includes(search.value.trim().toLowerCase()))
  if(sort.selectedIndex===1)visible.reverse()
  grid.replaceChildren(...visible)
  get('aside').hidden=!!visible.length
  get('h1').textContent=onlySaved?'Saved reviews':search.value.trim()?'Search results':category!=='0'?get('[data-cat="'+category+'"]').textContent:['Latest reviews','Oldest reviews'][sort.selectedIndex]
}
document.querySelectorAll('[data-id]').forEach(button=>{
  const id=button.dataset.id
  button.setAttribute('aria-pressed',saved.has(id))
  button.onclick=()=>{
    if(saved.has(id))saved.delete(id)
    else saved.add(id)
    localStorage.setItem('findfolk',JSON.stringify([...saved]))
    button.setAttribute('aria-pressed',saved.has(id))
    if(grid)render()
  }
})
if(grid){
  if(onlySaved)get('.saved').classList.add('active')
  const buttons=document.querySelectorAll('nav button')
  buttons.forEach(button=>{
    button.setAttribute('aria-pressed',button.dataset.cat===category)
    button.onclick=()=>{
      category=button.dataset.cat
      buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
      render()
    }
  })
  search.value=params.get('q')||''
  search.oninput=sort.onchange=render
  get('form').onsubmit=e=>e.preventDefault()
  render()
}
window.addEventListener('pageshow',event=>{
  if(event.persisted){
    saved.clear()
    JSON.parse(localStorage.getItem('findfolk')||'[]').forEach(id=>saved.add(id))
    document.querySelectorAll('[data-id]').forEach(button=>button.setAttribute('aria-pressed',saved.has(button.dataset.id)))
    if(grid)render()
  }
})
document.querySelectorAll('.share').forEach(button=>{
  button.onclick=async()=>{
    const link=button.closest('article').querySelector('a')
    const url=link.href
    try{
      if(navigator.share) return await navigator.share({title:link.textContent,url})
      await navigator.clipboard.writeText(url)
      const message=document.createElement('output')
      message.textContent='Link copied'
      button.parentElement.append(message)
      setTimeout(()=>message.remove(),1800)
    }catch(error){
      if(error.name!=='AbortError')window.prompt('Copy review link',url)
    }
  }
})

const menu=get('.contents')
if(menu){
  const mobile=matchMedia('(max-width:900px)')
  const links=[...menu.querySelectorAll('a')]
  const targets=links.map(a=>document.querySelector(a.hash))
  function highlight(){
    if(mobile.matches)return
    const active=targets.findLastIndex(target=>target.getBoundingClientRect().top<innerHeight*.33)
    const index=scrollY+innerHeight>=document.documentElement.scrollHeight-2?links.length-1:Math.max(0,active)
    links.forEach((link,i)=>{
      if(i===index)link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll',highlight,{passive:true})
  highlight()
}
