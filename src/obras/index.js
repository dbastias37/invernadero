import {instalada} from '../obras/compostaje.js'
import {fondoTaller} from './recinto.js'
import {servicio} from './servicio.js'
import {enMano} from '../cuidados/puesto.js'
import {chorro} from '../agua/chorros.js'
import {alMundo} from '../agua/riego.js'
import {contenedor} from './contenedor.js'
import {crearCompost} from './compost.js'
import {rect,overlap,footprint,validGround,touches} from '../physics.js'
import {T,group,pi,box,cyl,ball,batch,wood,contact,iron,copper} from '../art.js'
import {equipo,herramienta,colores,acabados,etiquetas,bolsa,trastos,decoracion,caballete} from './modelos.js'
import {superficies} from './superficies.js'

const nombres={escoba:'Barre las hojas y arrastra cada montón al recogedor',llave:'Ajusta el mostrador, las dos vitrinas y sus cristales',plumilla:'E sobre el vidrio · Espera dos disparos y arrastra la plumilla',rodillo:'Elige un tarro en Solo personal y pinta las paredes y los cuatro pilares',cuadro:'Apunta al piso del salón y desliza hacia abajo para desplegar el caballete',adorno:'Apunta al piso del salón y desliza hacia abajo para desplegar el caballete',raices:'Apunta al piso del salón y desliza hacia abajo para desplegar el caballete',drenaje:'Apunta al piso del salón y desliza hacia abajo para desplegar el caballete'}
const coloresPared=p=>colores[p[0]][0]+(p[1]>=2?' · Papel tapiz · ':' · ')+acabados[p[1]]

const esBolsa=id=>id?.startsWith('bolsa')
const lamina=id=>id==='raices'||id==='drenaje'
const esDeco=id=>id==='cuadro'||id==='adorno'||lamina(id)
const limite=(x,a,b)=>Math.max(a,Math.min(b,x))

export function crearObras(ctx){
 const {scene,objects,ctrl,fachada,avisar,sonido}=ctx
 const mundo=group(scene)
 mundo.name='Taller y restauración';mundo.visible=false
 const taller=equipo(mundo),{cubo,moverTapa}=contenedor(mundo),compost=crearCompost(ctx,mundo)
 const muestras=Object.entries(taller.objetos).sort(([a],[b])=>Number(b.startsWith("tinte"))-Number(a.startsWith("tinte")))
 const cuarto=servicio(mundo,taller,ctx)
 const {vidrios,suelos,paredes,tablones}=superficies(mundo,ctx.building)
 const paneles=[...vidrios,...suelos,...paredes],utiles=new Map()
 const isla=objects.get('isla-1')
 const movida=()=>Math.hypot(isla.node.position.x-3.71,isla.node.position.z-2.67)>.84
 const faltaMover=()=>!listo('moverIsla')&&!listo('isla')
 function guiaIsla(){
  if(ctrl.moving===isla)return 'WASD · Desplaza la isla un metro y pulsa E para dejarla. Q cancela.'
  if(ctx.util==='escoba')return 'Q · Guarda la escoba. Mantén E sobre la base de la isla para correrla.'
  return 'Mantén E en la base de la isla central. Muévela con WASD y déjala con E.'
 }
 const pedazos=trastos(group(mundo,2.24,0,7.85))
 const bolsas=[group(mundo,1.66,.363,5.93),group(mundo,2.24,.363,7.85)]
 bolsas.forEach((g,i)=>{bolsa(g,!i);contact(g,0,-.36,0,.57,.6)})
 const montones=suelos.map(p=>{
  // El centro geométrico de este sector cae dentro del mueble de caja.
  const g=group(mundo,p.id==='cajaSuelo'?5.68:p.x,.023,p.z)
  for(let i=0;i<32;i++){
   const a=17*i,r=.165*Math.sqrt(i/32)
   const hoja=ball(g,[0x85552d,0x976434,0x739246,0xde9526][i%4],Math.cos(a)*r,.076-r*.38,Math.sin(a)*r,.072,.013,.029,7)
   hoja.rotation.set(.2*i,a,.2*Math.cos(i))
  }
  contact(g,0,-.022,0,.66,.53)
  return batch(g)
 })
 const limpiarCristal=chorro(mundo),gotas=group(mundo)
 const salida=new T.Vector3(),impacto=new T.Vector3()
 const vidrioMojado=new T.MeshPhongMaterial({color:0xbbefff,transparent:true,opacity:.67,
  specular:0xffffff,shininess:84,depthWrite:false})
 const perlas=new T.InstancedMesh(new T.SphereGeometry(1,6,4),vidrioMojado,96)
 perlas.frustumCulled=false;perlas.raycast=()=>{}
 gotas.add(perlas);gotas.visible=false
 const rastro=new T.Object3D()
 let botella,lavado
 const escaparates=['vitrina-1','vitrina-2','caja'].map((id,i)=>{
  const o=objects.get(id),g=group(o.node)
  g.name='Bisagra suelta · '+id
  const caja=i===2
  const v=group(g,caja?-.207:.281,caja?.176:.39,0)
  v.rotation.y=caja?-pi/2:pi/2
  const w=caja?.286:1.78
  box(v,wood(0x8a6749),0,0,0,w,caja?.072:.174,.037,.005)
  for(const s of [-1,1]){
   box(v,iron,s*(w/2-.046),0,.02,caja?.035:.076,caja?.061:.21,.019,.003)
   cyl(v,copper,s*(w/2-.046),0,.039,caja?.011:.023,.022,undefined,6).rotation.x=pi/2
  }
  batch(v);g.visible=false
  // La zona de ajuste usa el mueble. El adorno no debe bloquear objetos
  // en el mismo soporte cuando la partida pasa al recorrido libre.
  v.traverse(n=>{if(n.isMesh)n.raycast=()=>{}})
  return {id,o,g,v,texto:caja?'Caja':'Vitrina '+(i+1)}
 })
 const galeria=group(mundo),previas=Object.fromEntries(['cuadro','adorno','raices','drenaje'].map(tipo=>[tipo,caballete(tipo)]))
 for(const n of Object.values(previas)){
  mundo.add(n);n.visible=false
  n.traverse(o=>{
   if(!o.isMesh)return
   o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.65;o.material.depthWrite=false;o.castShadow=false
  })
 }
 let giroRodillo=0,presion=0
 let d=null,modelo=null,ultimo=null,tiempo=0,sonando=0,anim=0,lado=0,arrastre=0
 const valor=id=>d.avance[id]||0
 const listo=id=>valor(id)>=1
 function restantes(id){
  if(lamina(id))return Number(ctx.juego.leer().ventas>0&&(!d.convenio||id===d.convenio)&&!d.decoracion.some(t=>lamina(t.tipo)))
  return (ctx.datos.compras[id]||0)+(id==='cuadro'?1:0)-d.decoracion.filter(t=>t.tipo===id).length
 }
 function actualizar(){
  for(const [i,tabla] of tablones.entries()){
   tabla.visible=!listo('vidrio'+i)
   tabla.rotation.x=(i?-1:1)*valor('vidrio'+i)*.135
   tabla.position.x=-.151-valor('vidrio'+i)*.108
  }
  for(const {id,g,v} of escaparates){
   g.visible=!listo(id)
   v.rotation.z=-.141*(1-valor(id))
  }
  const barrido=suelos.every(s=>listo(s.id))
  pedazos.visible=!listo('recoger')
  bolsas[0].visible=barrido&&!listo('bolsa0')&&ctx.util!=='bolsa0'
  bolsas[1].visible=listo('recoger')&&!listo('bolsa3')&&ctx.util!=='bolsa3'
  for(const [i,m] of montones.entries()){
   const p=suelos[i],t=p.m.porcentaje()/100
   m.visible=t>0&&!listo(p.id)
   m.scale.setScalar(Math.sqrt(t)*(1-valor(p.id)*.76))
  }
  for(const [id,t] of Object.entries(taller.objetos)){
   t.n.visible=esDeco(id)?restantes(id)>Number(ctx.util===id):ctx.util!==id
  }
 }
 function montar(t){
  const m=caballete(t.tipo)
  if(t.y!==0){
   // Las láminas de las versiones anteriores se recuperan en un trípode.
   t.z=t.s>0?.69:8.23;t.y=0;t.giro=t.s>0?0:pi
  }
  galeria.add(m);m.position.set(t.x,0,t.z);m.rotation.y=t.giro||0
  m.updateWorldMatrix(true,true)
 }
 function iniciar(){
  d=ctx.datos.obras
  const restaurada=!!ctx.juego.leer()?.restaurada
  if(!d.avance){
   Object.assign(d,{avance:{},capas:{},mascaras:{},decoracion:[],tinte:0,acabado:0})
   // Una partida anterior a las obras conserva la apertura que había ganado.
   if(restaurada){
    for(const id of ['vidrio0','vidrio1','bolsa0','bolsa3','recoger',...escaparates.map(o=>o.id),...suelos.map(s=>s.id)])d.avance[id]=1
    for(const p of paneles)d.mascaras[p.id]='1'
    for(const p of paredes)d.capas[p.id]={color:[3,0]}
   }
  }
  // Migrar solo las tareas añadidas. Conservar los paños y los trabajos previos.
  if(!d.sectores){
   for(const p of paneles){
    if(!(p.pilar||p.puerta||p.tipo==='suelo'))continue
    if(restaurada||p.tipo==='suelo'&&listo('bolsa0')){
     d.mascaras[p.id]='1'
     if(p.tipo==='suelo')d.avance[p.id]=1
     if(p.pilar)d.capas[p.id]={color:[5,0]}
    }
   }
   d.sectores=1
  }
  if(movida()||listo('isla'))d.avance.moverIsla=1
  for(const p of paneles){
   const capa=d.capas[p.id]
   if(p.tipo==='pared')p.estilo(...(capa?.color||[0,0]),capa?.previa)
   p.m.cargar(d.mascaras[p.id]);p.mojar(p.tipo==='vidrio'&&listo('mojar'+p.id));p.refrescar()
  }
  for(const t of d.decoracion)montar(t)
  moverTapa(0,false,true)
  cuarto.paso();mundo.visible=true;fachada.obra(true);compost.dibujar()
  actualizar();mundo.updateWorldMatrix(true,true)
 }
 function salir(){
  for(const p of paneles)if(d)d.mascaras[p.id]=p.m.guardar()
  for(const p of vidrios)if(p.puerta)p.placa.visible=false
  for(const {g} of escaparates)g.visible=false
  for(const n of Object.values(previas))n.visible=false
  for(const n of [...galeria.children]){
   n.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.dispose()
    if(!o.material.map?.userData.compartido)o.material.map?.dispose()
    o.material.dispose()
   })
   n.removeFromParent()
  }
  cancelarLavado();mundo.visible=false;fachada.obra(false)
  arrastre=anim=0;ultimo=modelo=d=null
 }
 // Una sola lectura de las superficies para el letrero y la lista diaria.
 // Un piso barrido aún necesita que el montón llegue al recogedor.
 function trabajos(guiar=false){
  if(!d)return []
  const punto=({x,y,z},nombre,alto=y)=>({x,y:alto,z,nombre})
  // La placa de la puerta gira con la hoja. Usar su cara actual, no las
  // coordenadas locales de la bisagra ni una posición fija en el muro.
  const vidrio=p=>punto(p.puerta?p.placa.localToWorld(new T.Vector3(0,0,.11)):p,p.nombre||'Vidrio '+(p.indice+1)+' · '+p.lado)
  const parte=(texto,hecho,donde)=>guiar&&!hecho&&donde?{texto,hecho,destino:donde()}:{texto,hecho}
  const basura=(i,nombre)=>esBolsa(ctx.util)?punto(cubo.position,'Basurero',.63):punto(bolsas[i].position,nombre)
  return [
   [parte('correr la isla central para barrer debajo',!faltaMover())],
   suelos.map((p,i)=>parte('barrer '+p.nombre,listo(p.id),()=>punto(montones[i].position,p.m.lista()?'Montón de hojas':'Hojas '+p.nombre))),
   [parte('sacar la bolsa de hojas junto a la entrada',listo('bolsa0'),()=>basura(0,'Bolsa de hojas'))],
   [parte('recoger la greda rota junto a la pared sin estantes',listo('recoger'),()=>punto(pedazos.position,'Greda rota')),
    parte('sacar la bolsa de greda',listo('bolsa3'),()=>basura(1,'Bolsa de greda'))],
   [...tablones.map((t,i)=>parte('reparar vidrio '+(i+1),listo('vidrio'+i),()=>punto(t.position,'Tablones · Vidrio '+(i+1),1))),
    ...escaparates.map(v=>parte('ajustar '+v.texto.toLowerCase(),listo(v.id),()=>v.id))],
   vidrios.map(p=>parte('limpiar '+(p.nombre||'vidrio '+(p.indice+1)+' · '+p.lado),p.m.lista(),()=>vidrio(p))),
   paredes.map((p,i)=>parte('pintar '+(p.nombre||'pared '+(i?'del taller':'de las repisas')),p.m.lista()||!!d.capas[p.id]?.previa,
    ()=>punto(p,p.nombre||(i?'Pared del taller':'Pared de las repisas'))))
  ]
 }
 function faltas(){
  if(!d)return []
  const [isla,piso,bolsa,greda,...otras]=trabajos()
  const primero=lista=>lista.find(p=>!p.hecho)
  return [primero(isla),primero(piso)||primero(bolsa),primero(greda),...otras.flat()].filter(p=>p&&!p.hecho).map(p=>p.texto)
 }
 function destinoBolsa(id){
  return id==='bolsa0'&&instalada(ctx.datos.compras)&&!ctx.juego.leer().vivero.compost?.paso?
   'Lleva las hojas a la compostera junto al basurero del fondo.':'Lleva la bolsa al basurero del fondo del invernadero.'
 }
 function objetivo(){
  if(!d)return null
  const id=ctx.util
  if(esBolsa(id))return destinoBolsa(id)
  if(faltaMover()&&(!id||id==='escoba')&&ctrl.player.x>0&&ctrl.player.x<8.4)return guiaIsla()
  if(id==='rodillo'){
   const pendiente=faltas().find(t=>t.startsWith('pintar'))
   return (pendiente?'Falta '+pendiente:'Pintura terminada')+' · Q para guardar'
  }
  if(id==='escoba'){
   const faltan=suelos.filter(p=>!listo(p.id))
   const p=faltan.find(p=>p.fuera===(ctrl.player.x<0))||faltan[0]
   if(p)return (suelos.length-faltan.length)+' / '+suelos.length+' sectores · '+(p.m.lista()?'Recoge el montón ':'Barre ')+p.nombre+'.'
   return (listo('bolsa0')?'Piso barrido.':'Toma la bolsa junto a la entrada con E.')+' · Q para guardar la escoba'
  }
  if(id==='llave'||id==='plumilla'){
   const tarea=faltas().find(t=>id==='llave'?/^(ajustar|reparar)/.test(t):t.startsWith('limpiar'))
   return (tarea?'Falta '+tarea:'Trabajo terminado')+' · Q para guardar'
  }
  if(nombres[id])return nombres[id]+' · Q para guardar'
  const tarea=faltas()[0]
  if(!tarea)return null
  const tool=tarea.includes('barrer')?'la escoba':tarea.includes('ajustar')||tarea.includes('reparar')?'la llave':tarea.includes('limpiar')?'la plumilla':tarea.includes('pintar')?'el rodillo':''
  return tool?'Busca '+tool+' en la rueda (clic central) o tras la puerta Solo personal para '+tarea+'.':'Falta '+tarea+'.'
 }
 function tomar(id){
  cancelarLavado()
  let clave=id==='rodillo'?'rodillo'+d.tinte:id
  if(!utiles.has(clave)){
   const m=esDeco(id)?decoracion(id):herramienta(id,colores[d.tinte][1])
   utiles.set(clave,m)
  }
  modelo=utiles.get(clave)
  modelo.name=id
  ctx.equipar(id,modelo);anim=arrastre=presion=giroRodillo=0;ultimo=null
  actualizar();mover(0)
  sonido('hoja')
  avisar(nombres[id]||destinoBolsa(id))
 }
 function mover(dt){
  if(lavado||!modelo||modelo.name!==ctx.util)return
  const id=ctx.util,alto=ctrl.player.bob
  const trabajar=anim>0,vaiven=Math.sin(tiempo*6)
  anim=Math.max(0,anim-dt)
  const a=trabajar?1:0
  // La herramienta reacciona solo cuando el gesto actúa sobre la superficie.
  presion+=(a-presion)*(1-Math.exp(-dt*19))
  modelo.articular?.(id==='rodillo'?giroRodillo:presion)
  const x=esDeco(id)?.37:id==='escoba'?.17:id==='rodillo'?.197:.186
  const y=esDeco(id)?-.311:esBolsa(id)?-.061:id==='escoba'?-.093:-.214
  const z=esDeco(id)?-.71:id==='escoba'?-.404:-.454
  modelo.position.set(x-a*.091+lado*.036,y+alto+a*(.04+.019*vaiven),z-a*.069)
  if(id==='escoba')modelo.rotation.set(1.06+.31*a+.068*vaiven*a,0,-.157+lado*.12)
  else if(esBolsa(id))modelo.rotation.set(.14,.15,-.2*alto)
  else if(esDeco(id))modelo.rotation.set(-.32,-.24,.08)
  else modelo.rotation.set(-.38-a*.27,-.11,.265+a*.23+lado*.25)
  lado*=Math.exp(-dt*7)
 }
 function paso(dt){
  if(!d)return
  if(faltaMover()&&!ctrl.moving&&movida()){
   d.avance.moverIsla=1;ctx.guardar();ctx.llegada?.revisar()
   avisar('¡Bien! Elige la escoba en la rueda del Taller y barre donde estaba la isla.')
  }
  tiempo+=dt
  cuarto.paso();mover(dt);compost.dibujar()
  const cerca=esBolsa(ctx.util)&&Math.hypot(ctrl.player.x-cubo.position.x,ctrl.player.z-cubo.position.z)<ctx.ray.far
  moverTapa(dt,cerca,ctrl.ajustes.quieto)
  if(!d.avisoMiga&&ctx.juego.leer().ventas>0&&!ctx.enModal&&ctrl.player.x>2.6&&ctrl.player.x<7.92&&ctrl.player.z>6.65){
   d.avisoMiga=true
   avisar('Miga de Monte · Nos dieron presupuesto para hacer un póster. Lo gastamos en que se entendiera. Si exhibes uno, te regalamos 10 L de sustrato.')
   ctx.guardar()
  }
  for(const [id,t] of Object.entries(taller.objetos))if(esDeco(id))t.n.visible=restantes(id)>Number(ctx.util===id)
  if(modelo&&ctx.util!==modelo.name){modelo=null;actualizar();ultimo=null}
  for(const p of paredes)p.paso(dt)
  if(lavado)animarLavado(dt)
 }
 function cancelarLavado(){
  if(!lavado)return
  limpiarCristal.parar();gotas.visible=false
  lavado=null;ultimo=null
  if(modelo&&ctx.util==='plumilla'){
   ctx.equipar('plumilla',modelo)
   mover(0)
  }
 }
 function rociar(p,xy){
  if(lavado||ctx.util!=='plumilla'||listo('mojar'+p.id)||p.m.lista())return
  botella??=enMano('agua')
  botella.name='Pulverizador de agua'
  if(!ctx.equipar('plumilla',botella))return
  lavado={p,xy,t:0,disparos:0}
  anim=presion=lado=0;ultimo=null
  animarLavado(0)
 }
 function animarLavado(dt){
  const l=lavado,{p,xy}=l
  if(ctx.util!=='plumilla'||!modelo||ctrl.moving||!punto(p)){
   cancelarLavado();return
  }
  const t=l.t+=dt
  // La pulsación del gatillo y el chorro comparten un reloj de animación.
  // Un toque repetido no añade disparos ni concede progreso de limpieza.
  const pulsos=[.19,.64]
  while(l.disparos<2&&t>=pulsos[l.disparos]){
   l.disparos++;sonido('agua')
  }
  const edad=t-pulsos[Math.max(0,l.disparos-1)]
  const fase=Math.sin(pi*limite(edad/.255,0,1))
  const cambio=1-T.MathUtils.smoothstep(t,0,.18)+T.MathUtils.smoothstep(t,1.01,1.19)
  botella.position.set(.148,.012*fase-.147-.28*cambio,-.41-.026*fase)
  botella.rotation.set(-.12+.094*fase,.27+.09*Math.sin(t*7),-.09,'YXZ')
  botella.aplicar(fase);botella.contenido.actualizar(.92-.022*l.disparos,dt)
  const dx=(l.disparos===2?1:-1)*Math.min(.138,p.ancho*.21)
  const x=limite(xy.x+dx,.16,p.ancho-.16),y=limite(xy.y,.18,p.alto-.32)
  impacto.set(x-p.ancho/2,p.alto/2-y,.006)
  p.placa.localToWorld(impacto)
  gotas.position.copy(impacto);p.placa.getWorldQuaternion(gotas.quaternion)
  if(edad>=0&&edad<.43){
   ctx.ojo.aspect=ctx.camera.aspect;ctx.ojo.updateProjectionMatrix();ctx.ojo.updateMatrixWorld()
   alMundo(botella.envase.localToWorld(salida.copy(botella.salida)),ctx.ojo,ctx.camera)
   limpiarCristal.mostrar('spray',salida,impacto,edad,{emision:.135,ancho:.15})
  }else limpiarCristal.parar()
  gotas.visible=edad>.105&&edad<.45
  if(gotas.visible){
   for(let i=0;i<perlas.count;i++){
    const a=i*2.4,k=(i*37%97)/97,r=.16*Math.sqrt(i/perlas.count)
    rastro.position.set(r*Math.cos(a),r*Math.sin(a)-edad*edad*(.04+.23*k),0)
    const radio=.0013+.0028*k
    rastro.scale.set(radio,radio*(1+edad*3*k),.0015)
    rastro.updateMatrix();perlas.setMatrixAt(i,rastro.matrix)
   }
   perlas.instanceMatrix.needsUpdate=true
   vidrioMojado.opacity=.78*limite((.45-edad)*8,0,1)
  }
  if(t>=1.19){
   cancelarLavado()
   d.avance['mojar'+p.id]=1;p.mojar(true);ctx.guardar()
   avisar('Vidrio húmedo · Pasa la plumilla de lado a lado.')
  }
 }
 function rueda(dy){
  if(ctx.util!=='rodillo')return false
  d.acabado=(d.acabado+acabados.length+Math.sign(dy))%acabados.length
  avisar('Rodillo · '+coloresPared([d.tinte,d.acabado]))
  ctx.guardar();return true
 }
 function herramientaDeTaller(){
  const {origin:o,direction:v}=ctx.ray.ray
  if(v.z<=0||!cuarto.dentro())return null
  const t=(fondoTaller-.162-o.z)/v.z
  if(t<0||t>2.96)return null
  const x=7.3-o.x-t*v.x,y=o.y+t*v.y
  // Los tarros están delante del panel, en el borde de la tabla.
  for(const [id,p] of muestras){
   const tarro=id.startsWith('tinte')
   const px=tarro?x+v.x*(.128/v.z):x,py=tarro?y-v.y*(.128/v.z):y
   const dy=tarro?py-p.y:id==='escoba'?py-.849:py-p.y-.046
   if(Math.abs(px-p.x)>p.w*.52||Math.abs(dy)>p.h*.51)continue
   if(tarro){
    const i=+id.slice(5)
    return {id,prioridad:89,texto:'E · Cargar rodillo con '+colores[i][0]+' · Rueda · Acabados y papel tapiz',usar:()=>{
     d.tinte=i;tomar('rodillo');ctx.guardar();avisar(coloresPared([d.tinte,d.acabado])+' · Rueda para elegir el acabado')
    }}
   }
   if(lamina(id)){
    if(!restantes(id))continue
    return {id,prioridad:89,texto:'E · Lámina de '+etiquetas[id].toLowerCase()+' · Miga de Monte'+(d.convenio?'':' · 10 L al exhibirla'),usar:()=>tomar(id)}
   }
   if(esDeco(id)&&!restantes(id))return {id,prioridad:52,texto:etiquetas[id]+' · Se compra en el notebook'}
   return {id,prioridad:89,texto:'E · '+(ctx.util===id?'Devolver ':'Tomar ')+etiquetas[id].toLowerCase(),usar:()=>{
    if(ctx.util===id){ctx.equipar(null);actualizar()}
    else tomar(id)
   }}
  }
  return null
 }
 function roce(g,fx='hoja'){
  anim=.19;lado=limite(g.dx/21,-1,1)
  if(ctx.util==='rodillo')giroRodillo=(giroRodillo+g.dy/220)%1.25
  if(tiempo>=sonando){
   sonido(fx)
   sonando=tiempo+(fx==='agua'?.83:.39)
  }
 }
 function arrastrar(id,texto,fin,{longitud=111,fx='hoja',herramienta,prioridad=74}={}){
  if(herramienta!==undefined&&herramienta!==ctx.util)return {id,texto:'Busca en el taller · '+etiquetas[herramienta]+' · '+texto,prioridad:24}
  return {id,texto,prioridad,fijar:true,movimiento:esBolsa(ctx.util)?'abajo':'lateral',progreso:valor(id),gesto:g=>{
   if(listo(id))return
   const delta=Math.hypot(g.dx,g.dy)
   if(delta<.1)return
   roce(g,fx)
   const avance=Math.min(1,valor(id)+Math.min(delta,longitud*.42)/longitud)
   d.avance[id]=avance
   if(avance===1){
    fin();actualizar();ctx.guardar();ctx.llegada?.revisar();sonido('elegir')
   }else actualizar()
  },soltar:()=>ctx.guardar()}
 }
 function limpiar(p,xy){
  const papel=p.tipo==='suelo',vidrio=p.tipo==='vidrio',pared=p.tipo==='pared'
  const id=p.id,valorColor=[d.tinte,d.acabado]
  const herramienta=papel?'escoba':vidrio?'plumilla':'rodillo'
  const nombre=p.nombre||(vidrio?'Vidrio '+(p.indice+1)+' · '+p.lado:papel?'Hojas':p.signo===1?'Pared de las repisas':'Pared del taller')
  if(vidrio&&!p.puerta&&!listo('vidrio'+p.indice)){
   const clave='vidrio'+p.indice
   return arrastrar(clave,'Arrastra para soltar los tablones y asegurar el marco',()=>avisar('Cristal ajustado. Limpia las dos caras con la plumilla.'),{herramienta:'llave',fx:'pasos',longitud:187})
  }
  if(id==='isla'&&faltaMover())return {id,prioridad:26,texto:guiaIsla()}
  if(papel&&p.m.lista())return arrastrar(id,'Arrastra el montón al recogedor',()=>avisar(suelos.every(s=>listo(s.id))?'Bolsa de hojas lista junto a la entrada.':'Montón recogido.'),{herramienta:'escoba',longitud:62})
  const porcentaje=p.m.porcentaje()
  if(ctx.util!==herramienta){
   if(p.m.lista()||ctx.util)return null
   if(p.puerta)return {id,prioridad:12,texto:'E · Abrir o cerrar · Elige la plumilla en la rueda para limpiar'}
   if(vidrio){
    if(ctx.hit()?.hit?.distance<xy.t-.12)return null
    return {id,prioridad:33,texto:'E · Limpiar con plumilla · '+nombre,usar:()=>{
     tomar('plumilla')
     if(!listo('mojar'+id))rociar(p,xy)
    }}
   }
   return {id,prioridad:12,texto:nombre+' · '+porcentaje+' % · Busca '+etiquetas[herramienta].toLowerCase()+' en el taller'}
  }
  const capa=d.capas[id]
  if(pared&&capa&&capa.color.join()!==valorColor.join()){
   const precio=capa.previa||p.m.lista()?1900:0
   return {id,prioridad:76,texto:'E · Cambiar a '+coloresPared(valorColor)+(precio?' por $1.900':' y reiniciar esta pared'),usar:()=>{
    if(precio){
     const resultado=ctx.comprar('pintura',precio)
     if(!resultado.ok){avisar(resultado.mensaje);return}
    }
    const previa=p.m.lista()?capa.color:capa.previa
    d.capas[id]={color:valorColor,previa};p.estilo(...valorColor,previa)
    p.m.borrar();p.refrescar();d.mascaras[id]='0';ctx.guardar()
    avisar('Arrastra el rodillo sobre la pared.')
   }}
  }
  if(p.m.lista())return {id,prioridad:12,texto:nombre+' · '+(pared?coloresPared(valorColor):'Limpio')}
  if(vidrio&&!listo('mojar'+id)){
   const usar=()=>rociar(p,xy)
   return {id:'mojar'+id,prioridad:76,texto:'E · Rociar dos veces · '+nombre,usar,
    gesto:g=>{if(g.inicio)usar()},fijar:true,movimiento:'clic'}
  }
  const texto=(pared?(p.pilar?p.nombre+' · ':'')+coloresPared(valorColor)+' · Pasa el rodillo':papel?'Barre '+nombre:'Pasa la plumilla · '+nombre)+' · '+porcentaje+' %'
  return {id,prioridad:76,texto,movimiento:pared?'vertical':'lateral',progreso:porcentaje/100,gesto:g=>{
   if(g.inicio||ultimo?.id!==id){ultimo={id,...xy};return}
   if(pared&&!d.capas[id]){d.capas[id]={color:valorColor};p.estilo(...valorColor)}
   const revision=p.m.revision
   const n=papel?p.pasar(ultimo,xy,.427,.362):vidrio?p.pasar(ultimo,xy,.208,.147):p.pasar(ultimo,xy,.228,.194)
   ultimo={id,...xy}
   if(!n&&revision===p.m.revision)return
   d.mascaras[id]=p.m.guardar();roce(g)
   if(papel)actualizar()
   if(p.m.lista()){
    sonido('elegir')
    if(pared)delete d.capas[id].previa
    avisar(nombre+' · '+(papel?'Ahora arrastra el montón a la pala.':'¡Listo!'))
    ctx.guardar();ctx.llegada?.revisar()
   }
  },soltar:()=>{ultimo=null;ctx.guardar()}}
 }
 // Rayo en el sistema local de cada superficie. El eje V del lienzo va hacia abajo.
 const inversa=new T.Matrix4(),local=new T.Ray()
 function punto(p){
  const suelo=p.tipo==='suelo',o=ctx.ray.ray.origin
  if(!p.puerta&&(o.x>8.43||(o.x<0)!==!!(p.fuera||p.pilar||p.tipo==='vidrio'&&p.x<0)))return
  if(p.puerta)p.placa.updateWorldMatrix(true,false)
  local.copy(ctx.ray.ray).applyMatrix4(inversa.copy(p.placa.matrixWorld).invert())
  if(local.direction.z>=-1e-6)return
  const t=-local.origin.z/local.direction.z
  if(!(t>0&&t<=3.68))return
  const x=local.origin.x+t*local.direction.x+p.ancho/2
  const y=p.alto/2-local.origin.y-t*local.direction.y
  const borde=suelo?.012:p.pilar?.065:p.puerta?.037:ctx.util ? .115 : .036
  if(x< -borde||x>p.ancho+borde||y< -borde||y>p.alto+borde)return
  return {x:limite(x,0,p.ancho),y:limite(y,0,p.alto),t}
 }
 function montarEnPiso(){
  const tipo=ctx.util,{origin:o,direction:v}=ctx.ray.ray
  const ayuda=texto=>({id:'caballete',texto,prioridad:81})
  if(v.y>=-.29)return ayuda('Mira el piso del salón para desplegar el caballete.')
  const paso=-o.y/v.y,x=o.x+paso*v.x,z=o.z+paso*v.z
  if(paso>3.84||x<.5||x>7.96||z<.52||z>9.08)return ayuda('Busca un lugar libre en el piso del salón.')
  const giro=Math.atan2(o.x-x,o.z-z),nueva={tipo,x,y:0,z,giro}
  const b=rect(x,z,.66,.46,giro)
  const obstaculos=[...objects.values()].filter(n=>!n.parent&&n.node.visible&&n.node.position.x<8.4).map(footprint)
  const libre=validGround(b,obstaculos,ctrl.player)&&!touches(b,o.x,o.z)&&!d.decoracion.some(t=>overlap(b,rect(t.x,t.z,.66,.46,t.giro)))
  const m=previas[tipo]
  if(!libre)return ayuda('Deja libre el acceso y separa el caballete de los muebles.')
  m.visible=true;m.position.set(x,0,z);m.rotation.y=giro
  return {id:'caballete-'+tipo,prioridad:81,fijar:true,movimiento:'abajo',texto:'Arrastra hacia abajo para desplegar el caballete',progreso:arrastre,gesto:g=>{
   if(g.inicio)arrastre=0
   arrastre=limite(arrastre+g.dy/63,0,1)
   if(arrastre<1||restantes(tipo)<=0)return
   let mensaje=etiquetas[tipo]+' en su lugar.'
   if(lamina(tipo)&&!d.convenio){
    const r=ctx.viveroAccion({tipo:'muestra'})
    if(!r.ok){arrastre=0;avisar(r.mensaje);return}
    d.convenio=tipo;mensaje=r.mensaje
   }
   d.decoracion.push(nueva);montar(nueva);m.visible=false;ctx.equipar(null)
   sonido('elegir');avisar(mensaje);actualizar();ctx.guardar()
  },soltar:()=>{arrastre=0}}
 }
 function foco(){
  for(const n of Object.values(previas))n.visible=false
  if(!d||ctx.enModal)return null
  const puerta=cuarto.foco()
  if(puerta&&(!ctrl.moving||ctrl.inHand))return puerta
  if(cuarto.dentro())return ctrl.moving||esBolsa(ctx.util)?null:herramientaDeTaller()
  if(ctrl.moving)return null
  const r=ctx.ray,util=ctx.util
  const abono=compost.foco()
  if(abono)return abono
  if(esBolsa(util)){
   if(ctrl.player.x<16.9||!r.intersectObject(cubo,true).length)return {id:util,prioridad:17,texto:destinoBolsa(util)}
   return arrastrar(util,'Desliza la bolsa hacia el contenedor',()=>{
    ctx.equipar(null);avisar('Bolsa depositada.')
   },{longitud:52})
  }
  if(lavado)return {id:'mojar'+lavado.p.id,texto:'Mojando el vidrio · '+lavado.disparos+'/2',prioridad:98,progreso:lavado.t/1.19,usar:()=>{}}
  if((ctrl.player.x>8.43&&util!=='plumilla')||(util&&!nombres[util]))return null
  if(esDeco(util))return montarEnPiso()
  if(!util){
   const i=galeria.children.findIndex(n=>r.intersectObject(n,true).some(h=>h.distance<2.53))
   if(i>=0)return {id:'recuperar'+i,prioridad:64,texto:'E · Recoger '+etiquetas[d.decoracion[i].tipo].toLowerCase(),usar:()=>{
    const [t]=d.decoracion.splice(i,1)
    galeria.children[i].removeFromParent()
    tomar(t.tipo);ctx.guardar()
   }}
  }
  if(ctrl.player.x>0&&ctrl.player.x<=8.43){
   if(faltaMover()&&(!util||util==='escoba')&&ctrl.player.z<6.7&&ctx.hit().o===isla)return {id:'correr',prioridad:75,texto:guiaIsla()}
   for(const [i,b] of bolsas.entries()){
    if(!b.visible||!r.intersectObject(b,true).length)continue
    const id=i?'bolsa3':'bolsa0'
    return {id:'tomar'+id,prioridad:73,texto:'E · Llevar bolsa de '+(i?'greda':'hojas')+' al fondo del invernadero',usar:()=>tomar(id)}
   }
   if(pedazos.visible&&r.intersectObject(pedazos,true).length)return arrastrar('recoger','Arrastra para juntar la greda rota en una bolsa',()=>avisar('E · Lleva la bolsa al fondo del invernadero.'),{longitud:68})
   if(!util||util==='llave'){
    const hit=ctx.hit()
    const t=escaparates.find(v=>!listo(v.id)&&(v.id===hit.o?.id||v.id==='caja'&&hit.o?.id==='mostrador'||v.o===hit.o?.parent))
    if(t)return arrastrar(t.id,'Arrastra la llave para ajustar · '+t.texto,()=>avisar(t.texto+' lista.'),{herramienta:'llave',longitud:99,fx:'pasos'})
   }
  }
  let mejor=null
  for(const p of paneles){
   if(util==='escoba'&&p.tipo!=='suelo'||util==='plumilla'&&p.tipo!=='vidrio'||util==='rodillo'&&p.tipo!=='pared')continue
   if(p.tipo==='suelo'&&listo(p.id))continue
   if(p.tipo==='vidrio'&&p.m.lista()&&util!=='plumilla')continue
   const xy=punto(p)
   if(!xy||mejor&&xy.t>=mejor.xy.t)continue
   mejor={p,xy}
  }
  if(!mejor)return null
  const {p,xy}=mejor
  if(p.tipo==='suelo'&&!util&&ctx.hit().o)return null
  if(p.tipo==='suelo'&&util==='escoba'){
   const hit=ctx.hit()
   if(hit.o?.kind==='large'&&hit.hit?.distance<xy.t-.06)
    return {id:'mueble',texto:'Q · Guarda la escoba. Mantén E en el mueble para correrlo con WASD.',prioridad:52}
   if(!p.fuera&&touches(footprint(isla),p.x+xy.x-p.ancho/2,p.z+xy.y-p.alto/2,.01))return null
  }
  return limpiar(p,xy)
 }
 const implementos=()=>Object.entries(etiquetas).filter(([id])=>!esDeco(id)||restantes(id)>0)
  .map(([id,n])=>[id,n,esDeco(id)?'lamina':id,()=>tomar(id)])
 function previsualizarVidrio(){
  const piezas=[...tablones,...vidrios.filter(p=>!p.puerta).map(p=>p.placa)]
  const visibles=piezas.filter(p=>p.visible)
  for(const p of visibles)p.visible=false
  return ()=>{for(const p of visibles)p.visible=true}
 }
 return {implementos,iniciar,salir,foco,paso,objetivo,faltas,trabajos,rueda,previsualizarVidrio}
}
