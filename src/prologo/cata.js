import {crearVoz} from './voz.js'
import {esDemo} from '../demo/edicion.js'
const estilos=`
.cata-tel,.cata-guia{position:fixed;z-index:37;color:#f9f4dc;font:500 clamp(14px,1.1vw,19px)/1.35 DMInvernadero,Arial,sans-serif;pointer-events:none}
.cata-tel{right:1.25vw;top:19%;width:clamp(228px,20vw,352px);border-radius:20px;background:#133b32f7;box-shadow:0 12px 50px #0b261d63;overflow:hidden;border:2px solid #fff0cc33}
.cata-tel [data-elige]{pointer-events:auto;cursor:pointer}
.cata-tel [data-elige]:hover{background:#fff3c5;color:#194739}
.cata-tel header{display:flex;align-items:center;gap:.75em;background:#275747;padding:.85em 1em}
.cata-tel header i{font:italic bold 2em JardinHoja,Georgia,serif;color:#264832;background:#fac975;display:flex;width:1.35em;height:1.35em;align-items:center;justify-content:center;border-radius:100%}
.cata-tel strong{font:700 1.28em JardinHoja,Georgia,serif}
.cata-tel small{display:block;color:#c4e0c6;font-size:.85em}
.cata-tel p{margin:.9em 1em}
.cata-tel footer{display:grid;gap:.34em;padding:0 .75em .75em}
.cata-tel footer div{background:#ffffff13;border-radius:.65em;padding:.6em .54em}
.cata-tel footer b{color:#f6bc67;margin-right:.45em}
.cata-tel img{display:block;margin:.85em auto 0;border-radius:8px;width:85%;max-height:19vh;object-fit:cover}
.cata-tel header span{flex:1}
.cata-tel header em{font-style:normal;font-size:.95em;color:#f9cd71}
canvas.cata-lectura{position:fixed;z-index:36;left:50%;height:auto;transform:translateX(-50%);pointer-events:none;clip-path:inset(5% 19% 6% 4%)}
.cata-guia{bottom:3vh;left:50%;width:min(90vw,680px);transform:translateX(-50%);text-align:center;background:#163c31f2;border-radius:20px;padding:1em}
.cata-guia:not([hidden]){box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:.3em}
.cata-guia>div{flex:1}
.cata-guia strong,.cata-guia small,.cata-guia span{display:block}
.cata-guia strong{font:700 1.47em JardinHoja,Georgia,serif;color:#ffe5ac}
.cata-guia small{margin:.42em auto;font-size:.98em}
.cata-guia span:not(:empty){margin:.55em 0}
.cata-guia i{display:block;height:100%;background:#f5bd63;border-radius:12px}
.cata-guia div div{margin:.76em auto 0;height:7px;border-radius:12px;background:#ffffff2d}
.cata-tel img[hidden],.cata-tel[hidden],.cata-guia[hidden]{display:none}
@media(max-height:500px){
 .cata-guia{bottom:1vh;padding:.42em .8em;font-size:12px}
 .cata-guia strong{font-size:1.29em}
 .cata-guia small,.cata-guia span:not(:empty){margin:.15em 0}
 .cata-guia div div{margin-top:.25em;height:4px}
}
@media(max-width:1040px){.cata-tel{width:220px;right:4px;top:5%;font-size:14px}}
@media(max-aspect-ratio:4/3){.cata-tel{top:0;right:0;max-width:88vw;width:max-content}.cata-tel header{padding:.35em .6em}.cata-tel header i{display:none}.cata-tel p{margin:.4em .8em}.cata-tel footer{display:flex;padding:.35em}}
`

export function telefono(ctx,alResponder){
 const voz=crearVoz(ctx)
 const style=document.createElement('style');style.textContent=estilos
 const tel=document.createElement('aside')
 tel.className='cata-tel';tel.hidden=true;tel.setAttribute('aria-live','polite')
 tel.innerHTML='<header><i>C</i><span><strong>Cata</strong><small></small></span><em>❧</em></header><img hidden alt="Foto del local"><p></p><footer></footer>'
 document.body.append(style,tel)
 const label=tel.querySelector('small'),msg=tel.querySelector('p'),pie=tel.querySelector('footer'),foto=tel.querySelector('img')
 const p=()=>ctx.datos.prologo
 let estado='',tiempo=0,suspendida=false,mensaje='',llamada=false,opciones=[]
 function efecto(){
  ctx.sonido('elegir')
  setTimeout(()=>{if(!tel.hidden)ctx.sonido('elegir')},210)
 }
 function mostrar(id,titulo,texto,respuestas=[],seg=0,imagen=''){
  voz.callar()
  estado=id;tiempo=seg;mensaje=texto
  if(id==='inicial'||id==='patas'||id==='caja'||id==='foto')efecto()
  else ctx.sonido('hoja')
  label.textContent=titulo;msg.textContent=texto;pie.replaceChildren();tel.hidden=suspendida
  foto.hidden=!imagen
  if(imagen)foto.src=imagen
  respuestas.forEach((s,i)=>{
   const linea=document.createElement('div'),k=document.createElement('b')
   k.textContent=(id==='foto'||id==='album')?'M':String(i+1)
   linea.dataset.elige=i+1;linea.append(k,s);pie.append(linea)
  })
  if(voz.disponible&&id!=='espera'){
   const audio=document.createElement('div')
   audio.dataset.elige='voz';audio.textContent=ctx.tactil?'Escuchar mensaje':'V  Escuchar mensaje'
   pie.append(audio)
   if(p().voz)voz.leer(texto)
  }
  opciones=respuestas
  const h=p().historial??=[]
  if(id!=='espera'&&h.at(-1)!==texto)h.push(texto)
 }
 function ocultar(){
  voz.callar();estado='';tiempo=0;tel.hidden=true;opciones=[];llamada=false
 }
 function pedirFoto(){
  mostrar('album','Cata','Entonces manda una del espacio que dejó. Apunta a la repisa donde estaba la planta.',['Tomar la foto'])
 }
 function pregunta(){
  const s=p()
  if(s.llamada===1){
   llamada=true
   const nota=['¿«Para todo lo demás, también»? Me hiciste reír.','¿Plantas en persona? Ya tienes una clienta.','Yo tampoco echaría de menos esas reuniones.'][s.linea||0]
   mostrar('inicial','Tu hermana · llamada',nota+' ¿Cuántas patas tiene el mesón que estás mirando?',['Cuatro.','A ver… parece que cuatro.'])
  }else if(s.llamada===2){
   llamada=true
   mostrar('patas','En llamada', (s.duda?'¡Revísalo!':'Perfecto.')+' El del aviso tenía tres. Te mandé una caja desde Concepción por Q-Express. Va aparte del pedido. No compres semillas y ábrela por arriba, por favor.',['¿Y si la abro por abajo?','Ya, te aviso cuando llegue.'])
  }
 }
 function llamar(){
  if(p().llamada)return
  p().llamada=1;pregunta();ctx.guardar()
 }
 function responder(n){
  if(!opciones[n-1])return false
  if(estado==='album')return fotoVenta()
  const s=p()
  s.historial.push('Tú · '+opciones[n-1])
  if(estado==='inicial'){
   s.duda=n===2;s.llamada=2;pregunta()
  }else if(estado==='patas'){
   s.llamada=3;s.broma=n===1;llamada=false
   mostrar('respuesta','Fin de la llamada',s.broma?'Vas a tener que aprender al tiro a barrer. ¡Suerte hoy!':'Que te vaya bonito. Y guarda la tarjetita que te mandé.',[],4)
  }else if(estado==='foto'){
   s.foto=2;mostrar('espera','Escribiendo…','·  ·  ·',[],1.6)
  }else if(estado==='finDemo'){
   s.finDemo=true;ocultar()
  }
  alResponder();ctx.guardar()
  return true
 }
 tel.addEventListener('pointerdown',e=>{
  const n=e.target.closest('[data-elige]')?.dataset.elige
  if(n){e.preventDefault();e.stopPropagation();if(n==='voz')escuchar();else responder(Number(n))}
 })
 function escuchar(){
  if(!estado||!voz.leer(mensaje))return false
  p().voz=true;ctx.guardar();return true
 }
 function tecla(k){
  if(suspendida)return false
  if(k==='KeyV')return escuchar()
  if(estado==='foto'||estado==='album')return k==='KeyM'&&responder(1)
  return /^(Digit|Numpad)[12]$/.test(k)&&responder(+k.at(-1))
 }
 function imagenLocal(){
  try{
   const c=document.createElement('canvas');c.width=352;c.height=208
   const b=c.getContext('2d')
   ctx.renderer.render(ctx.scene,ctx.camera)
   b.drawImage(ctx.canvas,0,0,c.width,c.height)
   return c.toDataURL('image/jpeg',.67)
  }catch{return ''}
 }
 function entrega(){
  if(p().avisada)return
  p().avisada=true
  mostrar('caja','Cata · Tu hermana','¡Me llegó el aviso de Q-Express! Dejaron mi caja en la vereda. Busca la que dice Concepción y llévala al mesón negro.',[],6)
  ctx.guardar()
 }
 function paso(dt){
  if(suspendida)return
  if(tiempo>0&&(tiempo-=dt)<=0){
   if(estado==='espera')mostrar('ah','Cata','Ah.',[],1.25)
   else if(estado==='ah'){
    pedirFoto()
    p().foto=3;ctx.guardar()
   }else ocultar()
  }
  if(ctx.enModal||estado)return
  if(ctx.juego.leer().ventas&&!p().foto){
   p().foto=1;mostrar('foto','Cata','¡La primera venta! ¿Me mandas una foto de la planta?',['Ya se la llevaron.'])
   ctx.guardar()
  }else if(esDemo()&&!ctx.juego.ensayo&&p().foto===4&&!p().finDemo){
   mostrar('finDemo','Fin del primer capítulo · Demo','Guarda esa foto. Un día vas a tener más de una vitrina y te va a gustar acordarte de esta. Por ahora, el barrio es tuyo.',['Seguir en mi florería'])
  }
 }
 function fotoVenta(){
  if(estado!=='album'||ctx.enModal)return false
  const id=ctx.hit()?.o?.id||''
  if(!/^(vitrina-|repisa-|isla-|mostrador)/.test(id)){
   ctx.avisar('Apunta al mueble donde estaba la planta.');return true
  }
  const img=imagenLocal()
  if(!img){ctx.avisar('No pude enfocar. Acércate un poco más.');return true}
  p().foto=4;p().album=img
  mostrar('fin','Álbum del negocio · 01','Mejor todavía. Ahora tienes espacio para la siguiente.',[],5,img)
  ctx.guardar();return true
 }
 function iniciar(){
  ocultar();suspendida=false
  if(p().llamada===1||p().llamada===2)pregunta()
  else if(p().foto===1)mostrar('foto','Cata','¡La primera venta! ¿Me mandas una foto de la planta?',['Ya se la llevaron.'])
  else if([2,3].includes(p().foto))pedirFoto()
 }
 return {iniciar,ocultar,llamar,entrega,paso,tecla,fotoVenta,voz,pausa(v){if(v)voz.callar();suspendida=v;tel.hidden=v||!estado},get visible(){return !!estado},get respondiendo(){return !tel.hidden&&opciones.length>0&&estado!=='album'},get enLlamada(){return llamada}}
}
