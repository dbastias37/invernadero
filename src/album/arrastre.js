// El ratón capturado entrega coordenadas del cursor del juego y eventos
// sintéticos. El dedo y el ratón libre usan la misma zona de destino.
export function arrastrar(panel,pegar){
 let gesto
 function terminar(){
  if(!gesto)return
  gesto.copia.remove()
  gesto.origen.classList.remove('tomada')
  gesto.destino?.classList.remove('acierto')
  gesto=null
 }
 function tomar(origen,id,x,y){
  terminar()
  const copia=origen.cloneNode(true)
  copia.removeAttribute('data-suelta')
  copia.classList.add('flotante')
  copia.setAttribute('aria-hidden','true')
  copia.tabIndex=-1
  panel.append(copia)
  origen.classList.add('tomada')
  gesto={origen,id,x,y,copia,k:origen.dataset.suelta}
  mover(x,y)
 }
 function mover(x,y){
  const g=gesto
  g.copia.style.left=x+'px';g.copia.style.top=y+'px'
  const el=document.elementFromPoint(x,y)?.closest('[data-hueco]')
  g.destino?.classList.remove('acierto')
  g.destino=el?.dataset.hueco===g.k?el:null
  g.destino?.classList.add('acierto')
 }
 panel.onpointerdown=e=>{
  const el=e.target.closest('[data-suelta]')
  if(!el||e.button!==0||gesto)return
  e.preventDefault()
  tomar(el,e.pointerId,e.clientX,e.clientY)
  if(e.isTrusted)el.setPointerCapture(e.pointerId)
 }
 panel.onpointermove=e=>{
  if(gesto?.id!==e.pointerId)return
  mover(e.clientX,e.clientY)
 }
 panel.onpointerup=e=>{
  if(gesto?.id!==e.pointerId)return
  mover(e.clientX,e.clientY)
  const {k,x,y,destino}=gesto
  terminar()
  if(destino&&Math.hypot(x-e.clientX,y-e.clientY)>6)pegar(k)
 }
 panel.onpointercancel=panel.onlostpointercapture=e=>{
  if(e.pointerId===gesto?.id)terminar()
 }
 window.addEventListener('blur',terminar)
 function teclado(e){
  if(!gesto&&!e.target.matches?.('[data-suelta]'))return false
  if(e.code==='Escape'&&gesto){terminar();return true}
  if(!['Space','Enter'].includes(e.code))return false
  if(e.repeat||gesto&&gesto.id!=='teclado')return true
  if(gesto){
   const {k}=gesto;terminar();pegar(k)
  }else{
   const r=panel.querySelector('.casilla').getBoundingClientRect()
   tomar(e.target,'teclado',r.x+r.width/2,r.y+r.height/2)
  }
  return true
 }
 return {terminar,teclado,get activo(){return !!gesto}}
}
