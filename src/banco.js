import {idioma} from './idioma/texto.js'
import {localizarDocumento} from './idioma/documento.js'
import {instalarTipos} from './menu/tipos.js'

// El catálogo solo crea un segundo contexto WebGL cuando se solicita.
export function instalarBanco(ctrl,meson,canvas){
 const panel=document.getElementById('practica'),btn=document.createElement('button')
 btn.id='abrirBanco';btn.textContent='B · Banco botánico'
 btn.style.cssText='position:absolute;right:18px;top:70px'
 panel.append(btn)
 let desconectar
 let modal=null,frame=null,texto=null
 const salir=()=>{
  if(!modal)return
  desconectar?.();modal.remove();modal=null;frame=null;texto=null
  ctrl.suspender(false);canvas.focus()
 }
 function ver(iniciales=false){
  const nueva=document.createElement('iframe')
  nueva.lang=idioma()
  nueva.title='Banco de plantas de Invernadero'
  nueva.style.cssText='width:100%;min-height:0;border:0;flex:1'
  nueva.onload=()=>{
   if(nueva!==frame)return
   const doc=frame.contentDocument
   if(!doc)return
   instalarTipos(doc)
   desconectar?.();desconectar=localizarDocumento(doc)
   // OrbitControls intenta capturar el arrastre en su propio documento.
   // Con Pointer Lock ya se lo enviamos al lienzo de origen hasta soltar.
   for(const lienzo of doc.querySelectorAll('canvas')){
    for(const metodo of ['setPointerCapture','releasePointerCapture']){
     const nativo=lienzo[metodo].bind(lienzo)
     lienzo[metodo]=id=>{if(!document.pointerLockElement)nativo(id)}
    }
   }
   const estilo=doc.createElement('style')
   estilo.textContent=`
    :root,body,body :is(input,select,button,textarea,small){font-family:var(--iv-texto)}
    body :is(h1,h2,h3,.word){font-family:var(--iv-titulo);color:inherit}
    :root{--ink:var(--iv-tinta);--paper:#fff4d9;--line:#d6bd91}
    body button,body select{border-radius:5px}
   `
   doc.head.append(estilo)
   doc.addEventListener('keydown',e=>{
    if(e.code==='Escape'&&doc.querySelector('dialog[open]'))return
    if(e.code==='Escape'||(e.code==='KeyB'&&!e.repeat&&!e.target.matches('input,textarea,select'))){e.preventDefault();salir()}
   },true)
   doc.addEventListener('click',e=>{
    const boton=e.target.closest('#previos,#original nav button:first-child')
    if(!boton)return
    e.preventDefault();e.stopImmediatePropagation();ver(!iniciales)
   },true)
   frame.focus()
  }
  nueva.srcdoc=iniciales?texto.replace('<html lang=', '<html data-iniciales lang='):texto
  if(frame)frame.replaceWith(nueva);else modal.append(nueva)
  frame=nueva
 }
 async function abrir(){
  if(modal||meson.abierto||ctrl.turning||ctrl.moving?.kind==='large')return
  ctrl.suspender(true)
  modal=document.createElement('section')
  modal.id='bancoJuego';modal.style.cssText='position:fixed;inset:0;background:#f8f6ed;display:flex;flex-direction:column;z-index:100'
  modal.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 2vw;background:#102f28;font:13px DMInvernadero,Arial,sans-serif;color:#fff9df"><span>Recorrido en pausa</span><button style="cursor:pointer;border:0;background:#fae3ab;font:600 13px DMInvernadero,Arial,sans-serif;color:#173d31;padding:7px 14px;border-radius:8px">Volver al local · Esc</button></div>'
  modal.querySelector('button').onclick=salir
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
  if(ctrl.ajustes.campana)return
  if(!modal&&(e.code!=='KeyB'||document.getElementById('vivero')?.open))return
  e.stopImmediatePropagation()
  if(e.repeat)return
  if(modal){if(e.code==='Escape'||e.code==='KeyB')salir()}
  else abrir()
 },true)
 new MutationObserver(()=>btn.hidden=meson.abierto).observe(document.getElementById('abrirMeson'),{attributeFilter:['hidden']})
 return {abrir,salir,get abierto(){return !!modal}}
}
