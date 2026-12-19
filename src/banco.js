// El catálogo solo crea un segundo contexto WebGL cuando se solicita.
export function instalarBanco(ctrl,meson,canvas){
 const panel=document.getElementById('practica'),btn=document.createElement('button')
 btn.id='abrirBanco';btn.textContent='B · Banco botánico'
 btn.style.cssText='position:absolute;right:18px;top:70px'
 panel.append(btn)
 let modal=null,frame=null,texto=null
 const salir=()=>{
  if(!modal)return
  modal.remove();modal=null;frame=null;texto=null
  ctrl.suspender(false);canvas.focus()
 }
 function ver(iniciales=false){
  const nueva=document.createElement('iframe')
  nueva.title='Banco de plantas de Segunda Hoja'
  nueva.style.cssText='width:100%;min-height:0;border:0;flex:1'
  nueva.onload=()=>{
   if(nueva!==frame)return
   const doc=frame.contentDocument
   if(!doc)return
   doc.addEventListener('keydown',e=>{
    if(e.code==='Escape'&&doc.querySelector('dialog[open]'))return
    if(e.code==='Escape'||(e.code==='KeyB'&&!e.repeat&&!e.target.matches('input,textarea,select'))){e.preventDefault();salir()}
   },true)
   doc.addEventListener('click',e=>{
    const boton=e.target.closest('#previos,#original nav button:first-child')
    if(!boton)return
    e.preventDefault();e.stopImmediatePropagation();ver(!iniciales)
   },true)
   const activo=()=>{if(nueva===frame)modal.querySelector('#aVivero').hidden=!doc.body.dataset.clave}
   new MutationObserver(activo).observe(doc.body,{attributeFilter:['data-clave']});activo()
   frame.focus()
  }
  nueva.srcdoc=iniciales?texto.replace('<html lang=', '<html data-iniciales lang='):texto
  if(frame)frame.replaceWith(nueva);else modal.append(nueva)
  frame=nueva
 }
 async function abrir(){
  if(modal||meson.abierto||ctrl.turning||ctrl.moving?.kind==='large')return
  ctrl.suspender(true)
  if(document.pointerLockElement)document.exitPointerLock()
  modal=document.createElement('section')
  modal.id='bancoJuego';modal.style.cssText='position:fixed;inset:0;background:#f8f6ed;display:flex;flex-direction:column;z-index:100'
  modal.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 2vw;background:#102f28;font:13px Arial;color:#fff9df"><span>Recorrido en pausa</span><button style="cursor:pointer;border:0;background:#fae3ab;font:600 13px Arial;color:#173d31;padding:7px 14px;border-radius:8px">Volver al local · Esc</button></div>'
  modal.querySelector('button').onclick=salir
  const comprar=document.createElement('button')
  comprar.id='aVivero';comprar.textContent='Ver en tienda'
  comprar.style.cssText='cursor:pointer;border:1px solid #a6b9a6;background:#2f594b;color:white;border-radius:8px;font-weight:600;padding:6px 14px;margin-left:auto;margin-right:8px'
  comprar.onclick=()=>{
   const datos=frame?.contentDocument?.body?.dataset
   if(!datos?.clave)return
   const detail={clave:datos.clave,variante:Number(datos.variante)||0}
   salir();document.dispatchEvent(new CustomEvent('vivero:variedad',{detail}))
  }
  modal.firstChild.insertBefore(comprar,modal.querySelector('button'))
  document.body.append(modal)
  const panelActual=modal
  try{
   const data=atob(document.getElementById('bancoHTML').textContent)
   const bytes=Uint8Array.from(data,c=>c.charCodeAt(0))
   const html=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
   if(modal!==panelActual)return
   texto=html;ver()
  }catch{
   if(modal===panelActual)modal.append('Usa una versión reciente de Chrome o Edge para abrir el banco.')
  }
 }
 btn.onclick=abrir
 window.addEventListener('keydown',e=>{
  if(document.getElementById('libroPrecio')?.open)return
  if(!modal&&(e.code!=='KeyB'||document.getElementById('vivero')?.open))return
  e.stopImmediatePropagation()
  if(e.repeat)return
  if(modal){if(e.code==='Escape'||e.code==='KeyB')salir()}
  else abrir()
 },true)
 new MutationObserver(()=>btn.hidden=meson.abierto).observe(document.getElementById('abrirMeson'),{attributeFilter:['hidden']})
 return {get abierto(){return !!modal}}
}
