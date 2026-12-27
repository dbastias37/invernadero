import {raton} from '../menu/raton.js'
import {libre,pintar} from './esmalte.js'

export function crearDibujo(panel,cambiar,prefs){
 const editor=document.createElement('article')
 editor.id='simetria'
 editor.innerHTML=`<style>
 #simetria{position:fixed;top:2vh;left:50%;transform:translateX(-50%);background:#10362fee;border:1px solid #e4c58f80;border-radius:16px;padding:9px;box-shadow:0 8px 36px #08171266}
 #simetria canvas{display:block;width:min(85vw,96vh,820px,calc(184vh - 468px));height:auto;touch-action:none;cursor:crosshair;margin:6px auto;background:linear-gradient(#ffffff29,#ffffff29) center/1px 100% no-repeat,linear-gradient(#ffffff29,#ffffff29) center/100% 1px no-repeat,#254f48;outline:1px solid #e4c58f91}
 #simetria footer,#niveles{display:flex;gap:4px;justify-content:center;align-items:center;flex-wrap:wrap}
 #acabados #simetria button,#acabados #niveles button{font-size:12px;padding:.4em .7em;margin:0}
 #acabados [aria-pressed=true]{box-shadow:0 0 0 2px #ffe7aa}
 #acabados button:disabled{opacity:.55;cursor:default}
 #acabados [hidden]{display:none!important}
 #acabados[data-vidrio]{background:linear-gradient(transparent,#081d19ef 33%);padding-bottom:1vh}
 #niveles{margin-bottom:6px}
 @media(max-height:540px){#simetria canvas{width:min(80vw,max(150px,calc(192vh - 366px)))}#simetria{padding:5px;top:1vh}#niveles{margin-bottom:2px}}
 </style><b></b><span>Dibuja en una esquina · Se refleja en las cuatro</span>
 <canvas width="1200" height="600" aria-label="Dibujo en espejo"></canvas>
 <footer><button>Oro</button><button>Fino</button><button>Deshacer</button><button>Limpiar</button></footer>`
 panel.prepend(editor)
 const canvas=editor.querySelector('canvas'),[tono,grosor,deshacer,limpiar]=editor.querySelectorAll('button')
 const colores=['Oro','Marfil','Menta','Coral','Lila']
 let pendiente=0,trazos=[],color=0,g=0,activo=null
 tono.onclick=()=>{color=(color+1)%5;tono.textContent=colores[color]}
 grosor.onclick=()=>{g=(g+1)%3;grosor.textContent=['Fino','Medio','Grueso'][g]}
 function refrescar(){
  pintar(canvas,libre,trazos)
  deshacer.disabled=limpiar.disabled=!trazos.length
  cambiar(trazos)
 }
 deshacer.onclick=()=>{trazos.pop();refrescar()}
 limpiar.onclick=()=>{trazos=[];refrescar()}
 function punto(e){
  if(e.pointerId!==activo)return
  const r=canvas.getBoundingClientRect(),p=trazos.at(-1).p
  const doblar=(t,w)=>Math.max(5,Math.round(w*(.5-Math.abs(.5-t))))
  const x=doblar((e.clientX-r.left)/r.width,800),y=doblar((e.clientY-r.top)/r.height,400)
  if(p.length>=1024||Math.hypot(p.at(-2)-x,p.at(-1)-y)<2)return
  p.push(x,y)
  if(!pendiente)pendiente=requestAnimationFrame(()=>{pendiente=0;refrescar()})
 }
 canvas.onpointerdown=e=>{
  if(e.button||activo!==null)return
  if(trazos.length>=96){editor.querySelector('span').textContent='96 trazos · Deshaz uno para seguir';return}
  activo=e.pointerId;if(!document.pointerLockElement)canvas.setPointerCapture(activo)
  trazos.push({color,g:[2,4,8][g],p:[]});punto(e)
 }
 canvas.onpointermove=punto
 canvas.onlostpointercapture=()=>{activo=null}
 return {get trazos(){return trazos},
  iniciar(t){trazos=structuredClone(t||[]);editor.querySelector('span').textContent='Dibuja en una esquina · Se refleja en las cuatro'},
  mostrar(ver){
   editor.querySelector('b').innerHTML=ver&&prefs?.ayudas?raton(prefs.quieto,'trazo'):''
   cancelAnimationFrame(pendiente);pendiente=0;editor.hidden=!ver;activo=null;if(ver)refrescar()}}
}
