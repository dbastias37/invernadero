import {Studio,destroy} from './stage.js'
import {pots} from './pots.js'
import {catalogoBonsai,piedras,porId} from './catalogo.js'
import {age,available,clamp,due,gauge,maxAngle,mixes,month,months,season,seasons,species,styles,train,wired} from './model.js'
import {titles} from './tree.js'
import {ciclo} from './motor.js'
import css from './taller.css'

const boton=(k,n,c='',off=false)=>`<button data-b="${k}" class="${c}" ${off?'disabled':''}>${n}</button>`
const fila=(...items)=>`<div class="fila">${items.join('')}</div>`
const guia=t=>`<div class="guia">${t}</div>`
const elegir=(k,n,v,items)=>`<label>${n}<select data-c="${k}">${items.map(([a,t])=>`<option value="${a}" ${v===a?'selected':''}>${t}</option>`).join('')}</select></label>`
const rango=(k,n,v,min,max,unidad='°')=>`<label><output>${v}${unidad}</output>${n}<input type="range" min="${min}" max="${max}" value="${v}" data-r="${k}" data-u="${unidad}"></label>`
const casilla=(k,n,v)=>`<label><input type="checkbox" data-c="${k}" ${v?'checked':''}>${n}</label>`
const envoltura=(pistas)=>`<style>${css}</style>
 <div class="escena"><canvas class="paisaje"></canvas>
  <canvas class="vista" aria-label="Gira el bonsái con el mouse y acerca la vista con la rueda"></canvas>
  <div class="marca"><svg viewBox="0 0 32 32"><path d="M6 23H26L23 27H9ZM14 22C24 16 9 16 18 9M17 16L25 11M15 16L9 13M10 14C1 14 2 7 11 7C14 2 22 2 23 7C31 7 31 15 23 13"/></svg>
  <div><b>Invernadero</b>Taller de bonsáis</div></div>
  <div class="pines"></div><div class="controles"></div>
 </div>
 <aside>
  <header></header><div class="menu"></div><div class="panel"></div>
  <div class="aviso" role="status"></div>
  <footer><select class="musica" aria-label="Música del taller" data-c="tema">
  <option value="-1">♫　Música de la campaña</option>${pistas.map((p,i)=>`<option value="${i}">♫　${p.nombre} · ${p.estilo}</option>`).join('')}</select>
  ${fila(boton('mover','Mover árbol'),boton('cerrar','Volver · Esc','fuerte'))}</footer>
 </aside>`

export function crearTaller(ctx,buscar,ejecutar,tomar){
 let root,studio,id,modo,i,S,D,stock,paso,datos,drag,proxima=0
 let fantasma=false,ocultar=false,actualizar=0,desplaza=0
 const $=k=>root.querySelector(k)
 const numero=k=>Number($('[data-c="'+k+'"]')?.value)
 const tiene=(clase,n)=>stock['bonsai.'+clase+'-'+n]||0
 const enRama=()=>modo<2
 const indices=()=>available(S)
 const ramas=()=>indices().map(j=>[j,(j+1)+' · '+titles[j]+(S.cut[j].wire?' · Alambre':'')+(S.cut[j].sac?' · Libre':'')])
 function avisar(t='',error=false){
  const a=$('.aviso');a.textContent=t;a.classList.toggle('error',error)
 }
 function recargar(){
  const f=buscar(id);S=f.S;paso=f.segundos
  stock=ctx.juego.leer().vivero.bonsai.stock
  if(!indices().includes(i))i=indices()[0]
  borrador()
 }
 function borrador(){
  D=structuredClone(S)
  const alambre=catalogoBonsai.find(p=>p.clase==='alambre'&&stock[p.id])
  datos={sku:alambre?.id||'',mm:gauge(S)(i),corte:65,fork:-1,raices:false,confirmar:false}
 }
 function accion(accion,op={}){
  const r=ejecutar(id,{accion,i,...op})
  if(r.ok){
   ctx.sonido('hoja')
   recargar();mostrar();pintar()
  }
  avisar(r.mensaje,!r.ok)
 }
 function pestaña(n){
  if(!root)return
  modo=n;ocultar=false;desplaza=0
  borrador();avisar();mostrar();pintar()
 }
 function escoger(n){
  if(!indices().includes(n))return
  i=n;avisar();borrador();mostrar();pintar()
 }
 function señalar(){
  const visible=enRama()&&!ocultar
  studio.highlight(visible?i:undefined,visible?datos.fork:-1,visible&&!modo?(datos.fork>=0?.08:datos.corte/100):0,modo===1)
 }
 function mostrar(){
  cancelAnimationFrame(actualizar)
  studio.set(D,fantasma&&enRama());señalar()
 }
 function situar(){
  if(!root||!enRama()||ocultar)return
  const usados=[],distancia=($('.pines').firstElementChild?.offsetWidth||26)+3
  const botones=Array.from($('.pines').children).sort((a,b)=>Number(b.classList.contains('activo'))-Number(a.classList.contains('activo')))
  for(const btn of botones){
   const j=Number(btn.dataset.b.slice(2)),cv=studio.nodes[j]?.cv
   if(!cv)continue
   const [origen,alto]=studio.project(cv.getPoint(.78))
   let x=origen,y=alto
   for(let n=1;n<=36&&usados.some(([a,b])=>Math.hypot(a-x,b-y)<distancia);n++){
    const r=distancia*Math.ceil(n/12)
    x=origen+r*Math.cos(n*2.4);y=alto+r*Math.sin(n*2.4)
   }
   usados.push([x,y])
   btn.style.left=x+'px';btn.style.top=y+'px'
  }
 }
 function controles(){
  $('.pines').innerHTML=!enRama()||ocultar?'':indices().map(j=>boton('r-'+j,j+1,
    (j===i?'activo ':'')+(S.cut[j].wire&&due(S,j)>=0?'pendiente':''))).join('')
  $('.controles').innerHTML=boton('menos','−')+boton('inicio','Centrar')+boton('mas','＋')+
   (enRama()?boton('detalle','Acercar')+boton('hojas',fantasma?'Hojas':'Estructura',fantasma?'activo':'')+boton('guias',ocultar?'Números':'Ocultar'):'')
  studio.invalidate()
 }
 function poda(q){
  const bif=studio.nodes[i]?.forks||[]
  const opciones=[[-1,'Rama principal'],...Object.keys(bif).map(n=>[+n,'Ramilla '+(+n+1)])]
  if(q.wire)return guia('Esta rama tiene alambre. Retíralo en Guiar antes de hacer un corte.')+boton('tab1','Revisar alambre','fuerte')
  return elegir('fork','Zona de corte',datos.fork,opciones)+(datos.fork<0?
    rango('corte','Conservar desde la base',datos.corte,24,95,'%')+
    fila(boton('pinch','Despuntar','',!!q.pinched),boton('shorten','Cortar aquí','fuerte'))+
    boton('sacrificio',q.sac?'Detener el crecimiento libre':'Dejar como rama de sacrificio',q.sac?'activo':'')+
    guia(q.sac?'La rama crecerá más que las demás y ayudará a engrosar el tronco.':'El anillo rojo indica el corte. Para engrosar el tronco, deja crecer una rama de sacrificio. Puedes retirarla más adelante.')+
    (datos.confirmar?fila(boton('cancelar','Cancelar'),boton('remove','Confirmar corte','corte')):boton('preguntar','Quitar rama completa','',indices().length<=2))
    :boton('fork','Cortar la ramilla marcada','fuerte')+guia('Se conserva el resto de la rama. Acércate y activa Estructura para ver la unión.'))
 }
 function alambre(q){
  const bobinas=catalogoBonsai.filter(p=>p.clase==='alambre'&&stock[p.id])
  const W=S.cut[i].wire
  if(!W&&!bobinas.length)return guia('Compra una bobina de aluminio o cobre en Casa&Jardín · Bonsáis · Materiales. Cada bobina sirve para ocho ramas.')
  const limite=maxAngle(S),d=W?due(S,i):null
  return (W?guia(W.metal+' · '+W.mm+' mm. '+(d>0?'Hay una marca en la corteza. Retira el alambre.':d===0?'La rama está lista. Retira el alambre.':'Faltan '+(-d)+' ciclos para fijar la curva.')):
    elegir('sku','Bobina',datos.sku,bobinas.map(p=>[p.id,p.nombre.slice(10)+' · '+stock[p.id]+' usos']))+
    elegir('mm','Calibre recomendado · '+gauge(S)(i)+' mm',datos.mm,[1,1.5,2.5,4].map(v=>[v,v+' mm'])))+
    rango('bend','Elevación',q.bend,-limite,limite)+rango('turn','Giro lateral',q.turn,-70,70)+rango('tip','Curva de la punta',q.tip||0,-40,40)+
    fila(boton('cancelar','Restablecer'),boton('guiar',W?'Fijar ajuste':'Alambrar','fuerte'))+
    (W?boton('retirar','Retirar alambre',d>=0?'corte':''):guia('Previsualiza el doblez. Solo se descuenta al confirmar. Una espira muy fina sujeta menos.'))
 }
 function maceta(){
  const normales=(v,n)=>v===n?' · Actual':''
  const ceramica=pots.map((p,j)=>[j,p.name+normales(j,S.pot)]).filter(([n])=>n===S.pot||tiene('maceta',n))
  const tierras=mixes.map(([nombre],n)=>[n,nombre+' · '+tiene('mezcla',n)+' usos'])
  const rocas=piedras.map((t,n)=>[n,t]).filter(([n])=>!n||S.stone===n||tiene('piedra',n))
  const equipo=tiene('kit',0)
  return elegir('pot','Maceta',D.pot,ceramica)+elegir('mix','Mezcla',D.mix,tierras)+
   casilla('raices','Peinar y recortar raíces',datos.raices)+
   boton('trasplantar','Trasplantar','fuerte',!equipo||!tiene('mezcla',D.mix))+
   guia(!equipo?'Compra el kit reutilizable y una mezcla en Casa&Jardín · Bonsáis.':!tiene('mezcla',D.mix)?'Falta esta mezcla. La especie prefiere la mezcla '+mixes[species[S.sp][6]][0].toLowerCase()+'.':'La maceta que retires vuelve a la bodega. El árbol necesita reposo tras el cambio.')+
   '<h3>Paisaje</h3>'+elegir('stone','Piedras',D.stone,rocas)+
   (D.stone?rango('x','Lado',Math.round(D.x*100),-108,108,'%')+rango('z','Profundidad',Math.round(D.z*100),-58,58,'%'):'')+
   (S.moss||tiene('musgo',0)?casilla('moss','Musgo de cobertura',D.moss):'<p>Musgo disponible en Casa&Jardín.</p>')+
   boton('paisaje','Aplicar paisaje','fuerte')+boton('cancelar','Descartar vista previa')
 }
 function cuidar(){
  const a=species[S.sp],b=tiene('abono',0)
  return '<h3>'+styles[S.style][0]+' · '+styles[S.style][1]+'</h3>'+
   '<div class="barras">'+[['Vigor',S.vigor],['Humedad',S.water],['Nutrientes',S.food],['Ocupación de raíces',S.roots]].map(([t,v])=>`<div>${t}<span>${Math.round(v)} %</span><b><i style="width:${v}%"></i></b></div>`).join('')+'</div>'+
   guia('Un día de campaña equivale a un mes de cultivo. Llevas el '+Math.floor(paso/ciclo*100)+' % del ciclo. El árbol crece al volver al invernadero.')+
   '<p><b>'+a[2]+'</b><br>'+a[3]+'</p>'+
   '<p>Para regar, vuelve al invernadero y mantén el clic sobre el bonsái con la regadera llena.</p>'+
   boton('abonar','Aplicar abono · '+b+' dosis','fuerte',!b)+
   (b?'':'<p>Compra abono en Casa&Jardín · Bonsáis · Materiales.</p>')+
   (S.rest?guia('Reposo después de intervenir · '+S.rest+' ciclos'): '')+
   (wired(S).map(j=>boton('w-'+j,'Rama '+(j+1)+' · '+(due(S,j)>=0?'Retirar alambre':'Revisar en '+(-due(S,j))+' ciclos'))).join(''))+
   (S.log.length?'<h3>Cuaderno</h3>'+S.log.slice(0,5).map(([m,t])=>'<p><b>'+months[(S.start+m)%12]+'</b> · '+t+'</p>').join(''):'')
 }
 function pintar(){
  const a=species[S.sp],q=D.cut[i],alertas=wired(S).filter(j=>due(S,j)>=0)
  $('header').innerHTML=`<span class="sello">BONSÁI　 /　${seasons[season(S)].toUpperCase()}　 ·　${months[month(S)].toUpperCase()}</span><h2>${a[0]}</h2><i>${a[1]} · ${age(S)} años</i>`
  $('.menu').innerHTML=['Poda','Guiar','Maceta','Cuidados'].map((n,j)=>boton('tab'+j,n,j===modo?'activo':'')).join('')
  const panel=$('.panel')
  panel.innerHTML=(enRama()?elegir('rama','Rama seleccionada',i,ramas()):'')+
   [poda,alambre,maceta,cuidar][modo](q)
  panel.scrollTop=desplaza
  controles()
  if(alertas.length)avisar('Revisa el alambre de la rama '+(alertas[0]+1)+' en Guiar.',true)
 }
 function vistaPrevia(){
  cancelAnimationFrame(actualizar)
  actualizar=requestAnimationFrame(()=>{
   if(!root)return
   if(modo===1){
    const p=porId.get(datos.sku)
    if(!S.cut[i].wire&&p)train(D,i,p.color,p.metal,datos.mm)
    studio.bend(D,fantasma,i);señalar()
   }else if(modo===2)studio.set(D,false,'pot')
   else señalar()
  })
 }
 function cambiar(e){
  const el=e.target,k=el.dataset.c
  if(!k)return
  if(k==='tema'){proxima=+el.value;musica();return}
  if(k==='rama')return escoger(+el.value)
  desplaza=$('.panel').scrollTop
  if(k==='fork')datos.fork=+el.value
  if(k==='sku')datos.sku=el.value
  if(k==='mm')datos.mm=+el.value
  if(k==='raices')datos.raices=el.checked
  if(k==='moss')D.moss=el.checked
  if(['pot','mix','stone'].includes(k))D[k]=numero(k)
  if(['fork','mix','stone'].includes(k))pintar()
  vistaPrevia()
 }
 function ajustar(e){
  const el=e.target,k=el.dataset.r,v=+el.value
  if(!k)return
  el.previousElementSibling.textContent=v+el.dataset.u
  if(k==='corte')datos.corte=v
  if(['bend','turn','tip'].includes(k))D.cut[i][k]=v
  if(k==='x'||k==='z')D[k]=v/100
  vistaPrevia()
 }
 function zoom(f){studio.zoom=clamp(studio.zoom*f,.55,4.6);studio.invalidate()}
 function clic(e){
  const k=e.target.closest('button')?.dataset.b
  if(!k)return
  desplaza=$('.panel').scrollTop
  if(k==='cerrar')return cerrar()
  if(k==='mover'){const n=id;cerrar();tomar(n);return}
  if(k.startsWith('tab'))return pestaña(+k.slice(3))
  if(k.startsWith('r-'))return escoger(+k.slice(2))
  if(k.startsWith('w-')){i=+k.slice(2);return pestaña(1)}
  if(k==='cancelar')return escoger(i)
  if(k==='preguntar'){datos.confirmar=true;pintar();avisar('La rama completa dejará de crecer. Confirma para quitarla.',true);return}
  if(k==='inicio')return studio.home()
  if(k==='detalle')return studio.focus(i)
  if(k==='mas'||k==='menos')return zoom(k==='mas'?1.18:1/1.18)
  if(k==='hojas'){fantasma=!fantasma;mostrar();controles();return}
  if(k==='guias'){ocultar=!ocultar;controles();señalar();return}
  if(k==='guiar'){
   const {bend,turn,tip}=D.cut[i]
   return accion(k,{bend,turn,tip,sku:datos.sku,mm:datos.mm})
  }
  if(k==='trasplantar')return accion(k,{pot:D.pot,mix:D.mix,raices:datos.raices})
  if(k==='paisaje')return accion(k,{stone:D.stone,moss:D.moss,x:D.x,z:D.z})
  accion(k,{valor:k==='fork'?datos.fork:datos.corte/100})
 }
 function musica(){
  $('.musica').value=String(proxima)
  ctx.musica?.bonsai(proxima,n=>{
   proxima=n
   if(root)$('.musica').value=String(n)
  })
 }
 function teclado(e){
  if(!root||e.repeat)return
  if(e.code==='Escape'||(ctx.ctrl.ajustes.teclas[e.code]||e.code)==='KeyE'){
   e.preventDefault();e.stopImmediatePropagation();cerrar()
  }
 }
 function tamano(){studio?.resize()}
 function abrir(n){
  if(root||!buscar(n)?.pos)return
  id=n;i=0;modo=0;fantasma=false;ocultar=false;desplaza=0
  recargar()
  ctx.modal(true)
  root=document.createElement('section');root.id='taller-bonsai'
  root.innerHTML=envoltura(ctx.pistasBonsai)
  document.body.append(root)
  const canvas=$('.vista')
  try{
   studio=new Studio(canvas,$('.paisaje'))
   studio.onDraw=situar
   mostrar();pintar()
  }catch(err){
   cerrar();ctx.avisar('No se pudo abrir la vista del bonsái.');console.error(err);return
  }
  if(ctx.prefs.banda!=null&&ctx.prefs.banda!=='auto')proxima=-1
  musica()
  window.addEventListener('keydown',teclado,true)
  window.addEventListener('resize',tamano)
  root.addEventListener('click',clic);root.addEventListener('change',cambiar);root.addEventListener('input',ajustar)
  canvas.addEventListener('pointerdown',e=>{
   drag=[e.clientX,e.clientY,studio.theta,studio.pitch]
   if(e.isTrusted)try{canvas.setPointerCapture(e.pointerId)}catch{}
  })
  canvas.addEventListener('pointermove',e=>{
   if(!drag)return
   studio.theta=drag[2]-(e.clientX-drag[0])*.008
   studio.pitch=clamp(drag[3]+(e.clientY-drag[1])*.006,-.12,1.43)
   studio.invalidate()
  })
  for(const k of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(k,()=>{drag=null})
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))},{passive:false})
 }
 function cerrar(){
  if(!root)return
  ctx.musica?.bonsai(-1)
  window.removeEventListener('keydown',teclado,true)
  window.removeEventListener('resize',tamano)
  cancelAnimationFrame(actualizar);drag=null
  if(studio){
   cancelAnimationFrame(studio.dirty)
   studio.scene.traverse(m=>m.shadow?.dispose())
   destroy(studio.scene);studio.renderer.dispose();studio.renderer.forceContextLoss()
  }
  studio=null;root.remove();root=null;ctx.modal(false)
 }
 return {abrir,cerrar,get abierto(){return !!root}}
}
