import css from './selector.css'
import fotos from './miniaturas.json' with {type:'json'}
import {disenos} from './loza.js'

export function selector(ctx){
 const estilo=document.createElement('style'),panel=document.createElement('section')
 estilo.textContent=css
 panel.id='vajilla';panel.hidden=true
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true')
 panel.setAttribute('aria-labelledby','titulo-vajilla')
 panel.innerHTML=`<article><header><div><h2 id="titulo-vajilla"></h2><p></p></div><button aria-label="Cerrar">×</button></header>
  <div class="serie"></div><footer><output></output><button></button></footer></article>`
 document.body.append(estilo,panel)
 const q=s=>panel.querySelector(s)
 let actual,elegido,aplicar
 const botones=[]
 function elegir(i){
  elegido=i
  botones.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
  q('output').textContent=disenos[i][0]
  q('footer button').disabled=i===actual
  q('footer button').textContent=actual<0?'Elegir gratis':i===actual?'Tazón actual':'Cambiar · $9.990'
 }
 function cerrar(){
  if(panel.hidden)return
  panel.hidden=true;aplicar=null;ctx.modal(false)
 }
 q('header button').onclick=cerrar
 q('footer button').onclick=()=>{
  if(panel.hidden||actual===elegido)return
  const seguir=aplicar(elegido)
  if(typeof seguir==='string'){q('output').textContent=seguir;ctx.sonido('error');return}
  cerrar();ctx.sonido('elegir');seguir()
 }
 window.addEventListener('keydown',e=>{
  if(panel.hidden)return
  if(e.code==='Escape'||e.code==='KeyQ'){e.preventDefault();cerrar()}
  if(e.code==='Tab'){
   const nodos=[...panel.querySelectorAll('button:enabled')],n=nodos.indexOf(document.activeElement)
   nodos[(n+(e.shiftKey?-1:1)+nodos.length)%nodos.length].focus()
   e.preventDefault()
  }
  e.stopImmediatePropagation()
 },true)
 function abrir(id,confirmar){
  if(ctx.enModal)return
  if(!botones.length)disenos.forEach(([nombre],i)=>{
   const b=document.createElement('button')
   b.innerHTML='<img alt="" src="data:image/webp;base64,'+fotos['tazon'+i]+'"><span>'+nombre+'</span>'
   b.onclick=()=>elegir(i)
   q('.serie').append(b);botones.push(b)
  })
  actual=id;aplicar=confirmar
  q('h2').textContent=id<0?'Tu primer tazón':'Elige otro tazón'
  q('p').textContent=id<0?'¡Café listo! Tu cafetera viene con un tazón de regalo.':'Cada cambio de diseño cuesta $9.990.'
  elegir(Math.max(0,id))
  ctx.modal(true);panel.hidden=false
  botones[elegido].focus({preventScroll:true});botones[elegido].scrollIntoView({block:'nearest'})
 }
 return {abrir,cerrar}
}
