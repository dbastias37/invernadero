import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {taller,cuerpo,V,smooth} from './escena.js'
import {clips,Secuencia} from './motor.js'
import {montaje} from './acciones.js'
const $=id=>document.getElementById(id),q=s=>document.querySelector(s),press=(b,x)=>b.setAttribute('aria-pressed',x)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.004,13),canvas=q('canvas')
const error=e=>{$('badge').textContent='No se pudo abrir el visor · '+e;console.error(e)}
window.addEventListener('unhandledrejection',e=>error(e.reason))
let render
try{render=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:__TEST__})}
catch(e){error('Activa WebGL 2 en tu navegador');throw e}
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
render.setPixelRatio(Math.min(devicePixelRatio,1.55))
const fondo=taller(scene)
const actor=cuerpo(scene),orbit=new OrbitControls(cam,canvas)
orbit.minDistance=.055;orbit.maxDistance=3.16
let limpio=false,active,clip,t=0,play=false,loop=true,seq,revision=0,run=0,view=1,zoom=1,dirty=true,snap=false,retorno=null,delay=0,album,single,angulo=0,lupa=false
const grupos={0:'Macetas y platos',5:'Paquete de Cata',9:'Notebook',13:'Envases y saco',18:'Tierra y alisado',23:'Semillas',26:'Agua y cuidados',32:'Trasplante',35:'Hojas, poda y cosecha'}
let opt
const buttons=clips.map((c,i)=>{
 if(grupos[i]){
  const h=document.createElement('h3');h.textContent=grupos[i];q('nav').append(h)
  opt=document.createElement('optgroup');opt.label=h.textContent;$('choose').append(opt)
 }
 const b=document.createElement('button')
 b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+c.nombre
 b.onclick=()=>c===clip?inicio():cargar(i)
 opt.append(new Option(c.nombre,i));q('nav').append(b);return b
})
$('count').textContent=clips.length
$('choose').onchange=()=>cargar(+$('choose').value)
const tabs=[...document.querySelectorAll('[data-v]')]
tabs.forEach(b=>b.onclick=()=>camera(+b.dataset.v))
orbit.addEventListener('change',()=>dirty=true)
function camera(v,reset=true){
 view=v;dirty=true;orbit.enabled=v===3
 actor.body.visible=v!==1;$('clear').hidden=v!==3;fondo.visible=v!==3||!limpio
 if(reset){zoom=1;lupa=false}
 press($('lupa'),lupa);tabs.forEach(b=>press(b,+b.dataset.v===v))
 const centro=active?.focus||V(0,.17,-.04)
 cam.zoom=zoom*Math.min(1,cam.aspect/1.23)
 if(v===1){
  cam.fov=53;cam.position.set(0,.666,.427);cam.lookAt(centro)
 }else if(reset||v===2){
  cam.fov=43;cam.position.copy(v===2?V(.872,.702,-1.264):V(.582,.483,.586))
  orbit.target.copy(v===2?V(0,.327,.171):centro);cam.lookAt(orbit.target);orbit.update()
 }
 cam.updateProjectionMatrix()
}
new ResizeObserver(()=>{
 const {width,height}=canvas.getBoundingClientRect()
 render.setSize(width,height,false);cam.aspect=width/height;camera(view,false)
}).observe($('stage'))
$('clear').onclick=()=>{limpio=!limpio;fondo.visible=!limpio;press($('clear'),limpio);dirty=true}
function acercar(k){zoom=T.MathUtils.clamp(zoom*k,.68,4.8);camera(view,false)}
$('plus').onclick=()=>acercar(1.27);$('minus').onclick=()=>acercar(1/1.27);$('reset').onclick=()=>camera(view)
$('lupa').onclick=()=>{lupa=!lupa;camera(view,false)}
const seconds=t=>(t/1000).toFixed(3).replace('.',',')+' s'
function inicio(){
 if(!active||seq?.pendiente)return
 play=true;seq=new Secuencia(clip,'ensayo-'+(++run));t=0;delay=0;retorno=null;snap=false;dirty=true;last=performance.now()
}
async function cargar(i,arrancar=true){
 const token=++revision
 play=false;seq=null;retorno=null;delay=0;active?.destruir();active=null;clip=clips[i]
 $('choose').value=i
 buttons.forEach((b,j)=>press(b,i===j));q('h1').textContent=clip.nombre;$('info').textContent=clip.guia
 $('tiny').hidden=$('lupa').hidden=!['pellizcar','verter'].includes(clip.id)
 $('badge').textContent='Preparando…';$('end').textContent=seconds(clip.ms)
 $('cursor').max=clip.ms
 $('marks').innerHTML=clip.pasos.map(m=>'<i style="left:'+m/clip.ms*100+'%"></i>').join('')+clip.efectos.map(([m])=>'<b style="left:'+m/clip.ms*100+'%"></b>').join('')
 const m=await montaje(clip,{mini:$('mini').checked})
 if(token!==revision){m.destruir();return}
 active=m;scene.add(m.g);camera(view);refrescar();inicio()
 if(!arrancar)play=false
}
function confirmar({opId}){
 const mode=$('mode').value
 const r={opId,ok:mode!=='no'&&(mode!=='last'||seq.indice!==clip.efectos.length-1)}
 return mode==='delay'?new Promise(ok=>setTimeout(()=>ok(r),1000)):r
}
function ir(a){
 if(!active||seq?.pendiente)return
 play=false;delay=0;retorno=null;snap=true
 seq=new Secuencia(clip,'vista-'+(++run));seq.avanzar(a,()=>({ok:true}));t=seq.t;dirty=true
}
function toggle(){
 if(!active||seq.pendiente)return
 if(delay){play=false;delay=0;dirty=true;return}
 if(seq.fin){inicio();return}
 if(seq.cancelada){seq.reanudar();t=seq.t;retorno=null;play=false}
 play=!play;last=performance.now();dirty=true
}
$('play').onclick=toggle;$('start').onclick=inicio
$('cancel').onclick=()=>{if(!seq||seq.cancelada||seq.fin)return;seq.cancelar();seq.pendiente?.finally(()=>dirty=true);play=false;dirty=true}
$('back').onclick=()=>ir(t-1000/60);$('next').onclick=()=>ir(t+1000/60)
$('cursor').oninput=e=>ir(+e.target.value)
function repetir(){loop=!loop;press($('loop'),loop);if(!loop){delay=0;if(seq?.fin)play=false;dirty=true}}
$('loop').onclick=repetir;press($('loop'),loop)
$('size').onchange=$('dots').onchange=()=>dirty=true
$('mini').onchange=()=>cargar(clips.indexOf(clip))
window.addEventListener('keydown',e=>{
 if(e.target.matches('select,input[type=file]')||e.repeat&&e.key===' ')return
 if(e.key===' '){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();ir(t+(e.key==='ArrowLeft'?-1:1)*1000/60)}
 if(['1','2','3'].includes(e.key))camera(+e.key)
})
function dibujar(pintar=true){
 if(!active)return
 const size=+$('size').value
 const targets=active.pose(seq.pendiente||seq.rechazo&&t===seq.clip.efectos[seq.indice]?.[0]?Math.max(0,t-.001):t,size,!seq.cancelada&&!seq.pendiente)
 actor.update(targets,size,$('dots').checked)
 if(lupa&&active.datos.semilla){
  const v=active.datos.semilla.position
  const dir=view===1?V(.012,.068,.079):V(-.068,.055,-.047)
  cam.position.copy(v).add(dir);cam.lookAt(v)
 }
 if(pintar)render.render(scene,cam)
 $('cursor').value=t;$('time').textContent=seconds(t)
 $('play').textContent=play?'Pausar':seq.fin?'Reiniciar':seq.cancelada?'Reanudar':'Reproducir'
 $('badge').textContent=seq.pendiente?'Esperando respuesta':seq.rechazo?'Rechazado':seq.cancelada?'Cancelado':seq.fin?'Gesto completo':play?'En movimiento':'En pausa'
 $('hint').textContent=(view===3?'Arrastra para girar · ':'')+(clip.efectos[seq.indice-1]?.[1]||'Preparación')
 $('status').textContent=clip.efectos.length?(snap?'Vista · ':'')+seq.indice+' de '+clip.efectos.length+' efectos':'Solo movimiento'
 mostrarFoto()
 return targets
}
let last=performance.now()
function frame(now){
 const dt=Math.max(0,now-last);last=now
 if(active&&seq){
  if(seq.cancelada&&!seq.pendiente&&t!==seq.t){
   retorno??={desde:t,dt:0}
   retorno.dt+=dt;t=T.MathUtils.lerp(retorno.desde,seq.t,smooth(retorno.dt,0,345))
   if(retorno.dt>=345)t=seq.t
   dirty=true
  }else if(play&&!seq.cancelada){
   if(delay){delay-=dt;if(delay<=0)inicio()}
   else{
    seq.avanzar(dt*+$('speed').value,confirmar)
    if(!seq.rechazo)t=seq.t;else if(!retorno)t=Math.max(0,seq.clip.efectos[seq.indice][0]-.001)
    dirty=true
    if(seq.fin){if(loop)delay=820;else play=false}
    if(seq.rechazo)play=false
   }
  }
  if(dirty||seq.pendiente){dibujar();dirty=false}
 }
 requestAnimationFrame(frame)
}
function refrescar(){
 $('angle').replaceChildren()
 if(album){
  const tomas=album.data[clip.familia].secuencias
  tomas.forEach((s,i)=>$('angle').append(new Option(s.titulo+' · '+s.vista,i)))
  $('angle').value=angulo=clip.toma
 }
 $('angle').hidden=!album;$('foto').hidden=!album&&!single
}
function mostrarFoto(){
 if($('foto').hidden)return
 let src=single,caption='Referencia local'
 if(album){
  const s=album.data[clip.familia].secuencias[angulo]
  const p=s.duracionMs?s.poses.reduce((a,b)=>Math.abs(t-b.ms)<Math.abs(t-a.ms)?b:a):s.poses[Math.min(s.poses.length-1,Math.floor(t/clip.ms*s.poses.length))]
  src=album.pic[p.ref];caption=p.accion+(p.ms==null?' · detalle':' · '+seconds(p.ms))
 }
 if(/^data:image\/(webp|jpeg|png);base64,/.test(src)&&q('#foto img').getAttribute('src')!==src)q('#foto img').src=src
 $('pie').textContent=caption
}
$('angle').onchange=e=>{angulo=+e.target.value;dirty=true}
$('close').onclick=()=>{$('foto').hidden=true;album=single=null;q('#foto img').removeAttribute('src')}
$('file').onchange=async e=>{
 const [file]=e.target.files;e.target.value=''
 if(!file)return
 try{
  if(/^image\/(jpeg|png|webp)$/.test(file.type)){
   single=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(file)});album=null
  }else{
   const raw=await file.text()
   const data=JSON.parse(raw.split('const data=')[1].split(',pic=')[0]),pic=JSON.parse(raw.split(',pic=')[1].split(';\nconst $=')[0])
   for(const c of clips)if(!data[c.familia].secuencias[c.toma].poses.length)throw Error()
   for(const d of data)for(const s of d.secuencias)for(const p of s.poses)if(!/^data:image\/(webp|jpeg|png);base64,/.test(pic[p.ref]))throw Error()
   album={data,pic};single=null
  }
  refrescar();dirty=true
 }catch{alert('Elige el cuaderno original Invernadero_Manos_02D.html o una imagen JPG, PNG o WebP.')}
}
if(__TEST__)window.lab={cargar,clips,ir,camera,dibujar,actor,cam,scene,render,get active(){return active},get seq(){return seq}}
cargar(0);requestAnimationFrame(frame)
