import {traducir} from '../idioma/texto.js'
import {kitDe,redDe,caudales,patrones,horario} from './motor.js'
const opciones=(lista,v)=>lista.map(([k,n])=>'<option value="'+k+'"'+(String(v)===String(k)?' selected':'')+'>'+n+'</option>').join('')
const campo=(k,label,lista,val)=>'<label>'+label+'<select name="'+k+'">'+opciones(lista,val)+'</select></label>'
export const hora=h=>String(Math.floor(h)%24).padStart(2,'0')+':'+String(Math.floor(h*60+1e-7)%60).padStart(2,'0')
export function campos(r){
 if(r.nivel===1)return ''
 const horas=Array.from({length:24},(_,i)=>[i,hora(i)])
 const lapsos=Array.from({length:24},(_,i)=>[i+1,(i+1)+' h'])
 return (r.nivel===2?campo('aereo','Salida',[[1,'Línea aérea'],[0,'Gotero curvo']],+r.aereo):
  campo('automatico','Control',[[1,'Por humedad'],[0,'Por horario']],+r.automatico)+
  campo('patron','Cortina',Object.entries(patrones).map(([k,[n]])=>[k,n]),r.patron))+
  (!r.automatico?campo('inicio','Desde',horas,r.inicio)+campo('horas','Duración diaria',lapsos,r.horas):'')+
  campo('caudal','Caudal por salida',caudales.map(x=>[x,x+' mL/s']),r.caudal)+
  '<small>'+(r.automatico?'Vigila cada planta las 24 h, incluso en tu ausencia. Corta al recuperar la humedad ideal.':
   'Riega de '+hora(r.inicio)+' a '+hora(r.inicio+r.horas)+'. Vigila la humedad para evitar encharcamientos.')+'</small>'
}
export function ajuste(r,campo){
 const k=campo.name,val=k==='patron'?campo.value:['automatico','aereo'].includes(k)?!!Number(campo.value):Number(campo.value)
 return {...r,accion:'programar',[k]:val}
}
export function panelRiego(ctx,red,mover){
 let el
 const leer=()=>ctx.juego.leer().vivero
 function cerrar(){
  if(!el)return
  el.remove();el=null;window.removeEventListener('keydown',tecla,true)
  ctx.modal(false);ctx.ctrl.look()
 }
 function tecla(e){
  if(e.code==='Escape'||e.code==='KeyE'){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)cerrar()
  }
 }
 function enviar(orden){
  const r=ctx.viveroAccion({tipo:'cuidar',...orden})
  if(!r.ok){ctx.avisar(r.mensaje);return}
  ctx.sonido('elegir');dibujar()
 }
 function dibujar(){
  const s=leer(),r=redDe(s),kit=kitDe(s),t=s.cuidados||{}
  const activo=t.abierto,estado=!activo?'Llave cerrada':!horario(r,ctx.clock.natural)?'Espera el horario':r.automatico?'Sensores activos':'Llave abierta'
  el.innerHTML=`<style>
 #riegoPanel{position:fixed;z-index:9000;right:2vw;top:50%;transform:translateY(-50%);box-sizing:border-box;width:min(396px,95vw);max-height:93dvh;overflow:auto;padding:22px;background:var(--iv-papel,#fffaeb);color:#183e34;border-radius:10px;outline:3px double var(--iv-laton,#b99c61);outline-offset:-8px;box-shadow:0 14px 50px #11292366;font:15px/1.4 DMInvernadero,Arial,sans-serif;touch-action:pan-y}
 #riegoPanel h2{font:26px var(--iv-titulo,serif);margin:0}
 #riegoPanel :is(header,label,section,footer){display:flex;align-items:center;gap:8px;justify-content:space-between;margin:7px 0}
 #riegoPanel small{display:block;font-size:13px;margin:6px 0 12px}
 #riegoPanel :is(button,select){font:inherit;color:inherit;padding:8px 11px;border-radius:7px;border:1px solid #b9bfad;background:#fffdf5;cursor:pointer}
 #riegoPanel button:hover{background:#f4dfab}
 #riegoPanel .llave{background:#205641;color:white;width:100%;margin-bottom:10px}
 #riegoPanel section{background:#163f39;color:#d0f7d8;padding:11px;border-radius:6px}
 #riegoPanel footer{border-top:1px solid #afbaa1;padding-top:11px}
 #riegoPanel button:focus-visible{outline:3px solid #bd8d29}
 </style>
 <header>NIVEL ${r.nivel} · CUIDADOS<button data-accion="cerrar" aria-label="Cerrar">✕</button></header>
 <h2>${kit.nombre}</h2><section><strong>${estado}</strong><span>${((t.ml||0)/1000).toFixed(2)} L en total</span></section>
 <button class="llave" data-accion="llave">${activo?'Cerrar':'Abrir'} la llave</button>
 ${campos(r)}
 <footer><b>Tendido</b><span>${r.nivel===3?'Techo del invernadero':'Radio de '+kit.radio+' m'}</span></footer>
 <small data-info></small>
 <header><button data-accion="automatico">Conectar todas</button><button data-accion="manual">Editar salidas</button></header>
 <small>En Editar salidas, usa E en cada planta y Q al terminar. Para partir sin conexiones, recoge la red.</small>
 <footer><button data-accion="recoger">Recoger red</button>${r.nivel<3?'<button data-accion="mover">Mover equipo</button>':''}<button data-accion="cerrar">Listo</button></footer>`
  actualizar()
 }
 function actualizar(){
  if(!el)return
  const a=el.querySelector('[data-info]'),v=leer()
  const texto=red.salidas.length+' de '+Object.keys(v.plantas).length+' cultivos conectados · '+(redDe(v).cercanas?'Incluye plantas nuevas':'Selección manual')
  if(a.textContent!==traducir(texto))a.textContent=texto
 }
 function abrir(){
  if(el)return
  el=document.createElement('aside');el.id='riegoPanel';el.setAttribute('aria-label','Riego')
  ctx.modal(true);document.body.append(el)
  window.addEventListener('keydown',tecla,true)
  el.onchange=e=>enviar(ajuste(redDe(leer()),e.target))
  el.onclick=e=>{
   switch(e.target.dataset.accion){
    case 'llave':enviar({accion:'riego'});break
    case 'automatico':enviar({accion:'tender',cercanas:true});break
    case 'recoger':enviar({accion:'tender',cercanas:false});break
    case 'manual':cerrar();ctx.equipar('cuidados-manguera');ctx.avisar('Apunta a cada planta · E para conectar o retirar · Q para terminar');break
    case 'mover':cerrar();mover();break
    case 'cerrar':cerrar()
   }
  }
  dibujar()
 }
 return {abrir,cerrar,actualizar}
}
