import {group,pi,box,cyl,ball,batch,wood,contact,iron,copper} from '../art.js'
import {equipo,herramienta,colores,acabados,etiquetas,contenedor,bolsa,trastos,decoracion} from './modelos.js'
import {superficies} from './superficies.js'

const nombres={escoba:'Barre las hojas y arrastra cada montón al recogedor',llave:'Ajusta el mostrador, las dos vitrinas y sus cristales',plumilla:'Rocía y limpia cada vidrio por dentro y por fuera',rodillo:'Elige un tarro del taller y pinta ambas paredes',cuadro:'Acerca el cuadro a una pared y deslízalo al gancho',adorno:'Acerca la repisa a una pared y deslízala al gancho',raices:'Cuelga la lámina de raíces de Miga de Monte',drenaje:'Cuelga la lámina de drenaje de Miga de Monte'}
const coloresPared=p=>colores[p[0]][0]+' · '+acabados[p[1]]
const zonas=['frente a la isla','junto a la pared sin estantes','al lado de las repisas']
const esBolsa=id=>id?.startsWith('bolsa')
const lamina=id=>id==='raices'||id==='drenaje'
const esDeco=id=>id==='cuadro'||id==='adorno'||lamina(id)
const limite=(x,a,b)=>Math.max(a,Math.min(b,x))

export function crearObras(ctx){
 const {scene,objects,ctrl,fachada,avisar,sonido}=ctx
 const mundo=group(scene)
 mundo.name='Taller y restauración';mundo.visible=false
 const taller=equipo(mundo),cubo=contenedor(mundo)
 const {vidrios,suelos,paredes,tablones}=superficies(mundo)
 const paneles=[...vidrios,...suelos,...paredes],utiles=new Map()
 const pedazos=trastos(group(mundo,2.24,0,7.85))
 const bolsas=[group(mundo,1.66,.363,5.93),group(mundo,2.24,.363,7.85)]
 bolsas.forEach((g,i)=>{bolsa(g,!i);contact(g,0,-.36,0,.57,.6)})
 const montones=suelos.map(p=>{
  const g=group(mundo,p.x,.023,p.z)
  for(let i=0;i<32;i++){
   const a=17*i,r=.165*Math.sqrt(i/32)
   const hoja=ball(g,[0x85552d,0x976434,0x739246,0xde9526][i%4],Math.cos(a)*r,.076-r*.38,Math.sin(a)*r,.072,.013,.029,7)
   hoja.rotation.set(.2*i,a,.2*Math.cos(i))
  }
  contact(g,0,-.022,0,.66,.53)
  return batch(g)
 })
 const gotas=group(mundo)
 for(let i=0;i<29;i++){
  ball(gotas,i%4?0xbde8df:0xf6fff1,0,0,0,.006,.015,.009,6)
 }
 gotas.visible=false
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
 const galeria=group(mundo),previas=Object.fromEntries(['cuadro','adorno','raices','drenaje'].map(tipo=>[tipo,decoracion(tipo)]))
 for(const n of Object.values(previas)){
  mundo.add(n);n.visible=false
  n.traverse(o=>{
   if(!o.isMesh)return
   o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.65;o.material.depthWrite=false;o.castShadow=false
  })
 }
 let d=null,modelo=null,ultimo=null,tiempo=0,sonando=0,anim=0,lado=0,rocio=0,arrastre=0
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
  const m=decoracion(t.tipo)
  galeria.add(m);m.position.set(t.x,t.y,t.z);m.rotation.y=t.s>0?0:pi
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
  for(const p of paneles){
   const capa=d.capas[p.id]
   if(p.tipo==='pared')p.estilo(...(capa?.color||[0,0]),capa?.previa)
   p.m.cargar(d.mascaras[p.id]);p.refrescar()
  }
  for(const t of d.decoracion)montar(t)
  mundo.visible=true;fachada.obra(true)
  actualizar();mundo.updateWorldMatrix(true,true)
 }
 function salir(){
  for(const p of paneles)if(d)d.mascaras[p.id]=p.m.guardar()
  for(const {g} of escaparates)g.visible=false
  for(const n of Object.values(previas))n.visible=false
  for(const n of [...galeria.children]){
   n.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
   n.removeFromParent()
  }
  gotas.visible=false;mundo.visible=false;fachada.obra(false)
  arrastre=anim=rocio=0;ultimo=modelo=d=null
 }
 function faltas(){
  if(!d)return []
  const faltan=[]
  const polvo=suelos.findIndex(p=>!listo(p.id))
  if(polvo!==-1)faltan.push('barrer '+zonas[polvo])
  else if(!listo('bolsa0'))faltan.push('sacar la bolsa de hojas junto a la entrada')
  if(!listo('recoger'))faltan.push('recoger la greda rota junto a la pared sin estantes')
  else if(!listo('bolsa3'))faltan.push('sacar la bolsa de greda')
  for(const [i] of tablones.entries())if(!listo('vidrio'+i))faltan.push('reparar vidrio '+(i+1))
  for(const v of escaparates)if(!listo(v.id))faltan.push('ajustar '+v.texto.toLowerCase())
  for(const p of vidrios)if(!p.m.lista())faltan.push('limpiar vidrio '+(p.indice+1)+' · '+p.lado)
  for(const [i,p] of paredes.entries())if(!p.m.lista()&&!d.capas[p.id]?.previa)faltan.push('pintar pared '+(i?'del taller':'de las repisas'))
  return faltan
 }
 function objetivo(){
  if(!d)return null
  const id=ctx.util
  if(esBolsa(id))return 'Lleva la bolsa al contenedor de la vereda, al lado de la puerta.'
  if(id==='escoba'){
   const i=suelos.findIndex(p=>!listo(p.id))
   if(i>=0)return 'Escoba · Barre '+zonas[i]+' y arrastra el montón al recogedor.'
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
  return tool?'Busca '+tool+' en el taller junto a la puerta del invernadero para '+tarea+'.':'Falta '+tarea+'.'
 }
 function tomar(id){
  let clave=id==='rodillo'?'rodillo'+d.tinte:id
  if(!utiles.has(clave)){
   const m=esDeco(id)?decoracion(id):herramienta(id,colores[d.tinte][1])
   utiles.set(clave,m)
  }
  modelo=utiles.get(clave)
  modelo.name=id
  ctx.equipar(id,modelo);anim=arrastre=0;ultimo=null
  actualizar();mover(0)
  sonido('hoja')
  avisar(nombres[id]||'Lleva esta bolsa al contenedor de la vereda.')
 }
 function mover(dt){
  if(!modelo||modelo.name!==ctx.util)return
  const id=ctx.util,alto=ctrl.player.bob
  const trabajar=anim>0,vaiven=Math.sin(tiempo*6)
  anim=Math.max(0,anim-dt)
  const a=trabajar?1:0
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
  tiempo+=dt
  mover(dt)
  if(!d.avisoMiga&&ctx.juego.leer().ventas>0&&!ctx.enModal&&ctrl.player.x>2.6&&ctrl.player.x<7.92&&ctrl.player.z>6.65){
   d.avisoMiga=true
   avisar('Miga de Monte · Nos dieron presupuesto para hacer un póster. Lo gastamos en que se entendiera. Si cuelgas uno, te regalamos 10 L de sustrato.')
   ctx.guardar()
  }
  for(const [id,t] of Object.entries(taller.objetos))if(esDeco(id))t.n.visible=restantes(id)>Number(ctx.util===id)
  if(modelo&&ctx.util!==modelo.name){modelo=null;actualizar();ultimo=null}
  for(const p of paredes)p.paso(dt)
  if(rocio>0){
   rocio-=dt
   for(const [i,g] of gotas.children.entries())g.position.y-=dt*(.13+i*.009)
   gotas.visible=rocio>0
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
  if(v.z<=0||o.x>8.4||o.z>9.47)return null
  const t=(9.383-o.z)/v.z
  if(t<0||t>2.96)return null
  const x=7.3-o.x-t*v.x,y=o.y+t*v.y
  // Los tarros están delante del panel, en el borde de la tabla.
  for(const [id,p] of Object.entries(taller.objetos)){
   const tarro=id.startsWith('tinte')
   const px=tarro?x+v.x*(.128/v.z):x,py=tarro?y-v.y*(.128/v.z):y
   const dy=id==='escoba'?py-.849:py-p.y-.046
   if(Math.abs(px-p.x)>p.w*.52||Math.abs(dy)>p.h*.51)continue
   if(tarro){
    const i=+id.slice(-1)
    return {id,prioridad:89,texto:'E · Cargar rodillo con '+colores[i][0]+' · Rueda para cambiar el acabado',usar:()=>{
     d.tinte=i;tomar('rodillo');ctx.guardar();avisar(coloresPared([d.tinte,d.acabado])+' · Rueda para elegir el acabado')
    }}
   }
   if(lamina(id)){
    if(!restantes(id))continue
    return {id,prioridad:89,texto:'E · Lámina de '+etiquetas[id].toLowerCase()+' · Miga de Monte'+(d.convenio?'':' · 10 L al colgarla'),usar:()=>tomar(id)}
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
  if(tiempo>=sonando){
   sonido(fx)
   sonando=tiempo+(fx==='agua'?.83:.39)
  }
 }
 function arrastrar(id,texto,fin,{longitud=111,fx='hoja',herramienta,prioridad=74}={}){
  if(herramienta!==undefined&&herramienta!==ctx.util)return {id,texto:'Busca en el taller · '+etiquetas[herramienta]+' · '+texto,prioridad:24}
  return {id,texto,prioridad,fijar:true,progreso:valor(id),gesto:g=>{
   if(listo(id))return
   const delta=Math.hypot(g.dx,g.dy)
   if(delta<.1)return
   roce(g,fx)
   const avance=Math.min(1,valor(id)+Math.min(delta,longitud*.42)/longitud)
   d.avance[id]=avance
   if(avance===1){
    fin();actualizar();ctx.guardar();sonido('elegir')
   }else actualizar()
  },soltar:()=>ctx.guardar()}
 }
 function limpiar(p,xy){
  const papel=p.tipo==='suelo',vidrio=p.tipo==='vidrio',pared=p.tipo==='pared'
  const id=p.id,valorColor=[d.tinte,d.acabado]
  const herramienta=papel?'escoba':vidrio?'plumilla':'rodillo'
  const nombre=vidrio?'Vidrio '+(p.indice+1)+' · '+p.lado:papel?'Hojas':p.signo===1?'Pared de las repisas':'Pared del taller'
  if(vidrio&&!listo('vidrio'+p.indice)){
   const clave='vidrio'+p.indice
   return arrastrar(clave,'Arrastra para soltar los tablones y asegurar el marco',()=>avisar('Cristal ajustado. Limpia las dos caras con la plumilla.'),{herramienta:'llave',fx:'pasos',longitud:187})
  }
  if(papel&&p.m.lista())return arrastrar(id,'Arrastra el montón al recogedor',()=>avisar(suelos.every(s=>listo(s.id))?'Bolsa de hojas lista junto a la entrada.':'Montón recogido.'),{herramienta:'escoba',longitud:62})
  const porcentaje=p.m.porcentaje()
  if(ctx.util!==herramienta){
   if(p.m.lista()||ctx.util)return null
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
  const faltaAgua=vidrio&&!listo('mojar'+id)
  if(faltaAgua){
   const a=arrastrar('mojar'+id,'Arrastra para rociar · '+nombre,()=>avisar('Vidrio húmedo. Pasa la plumilla de lado a lado.'),{longitud:51,fx:'agua'})
   const aplicar=a.gesto
   a.gesto=g=>{
    aplicar(g)
    if(!(g.dx||g.dy))return
    rocio=.91;gotas.visible=true
    gotas.position.set(p.x*1.9,p.y+p.alto*.31,p.z)
    for(const [i,l] of gotas.children.entries())l.position.set(0,Math.sin(i*914)*.29,Math.cos(i*5.14)*1.2)
   }
   return a
  }
  const texto=(pared?coloresPared(valorColor)+' · Pasa el rodillo':papel?'Barre con pasadas amplias':'Pasa la plumilla · '+nombre)+' · '+porcentaje+' %'
  return {id,prioridad:76,texto,progreso:porcentaje/100,gesto:g=>{
   if(g.inicio||ultimo?.id!==id){ultimo={id,...xy};return}
   if(pared&&!d.capas[id]){d.capas[id]={color:valorColor};p.estilo(...valorColor)}
   const n=papel?p.pasar(ultimo,xy,.427,.362):vidrio?p.pasar(ultimo,xy,.421,.317):p.pasar(ultimo,xy,.507,.437)
   ultimo={id,...xy}
   if(!n)return
   d.mascaras[id]=p.m.guardar();roce(g)
   if(papel)actualizar()
   if(p.m.lista()){
    sonido('elegir')
    if(pared)delete d.capas[id].previa
    avisar(nombre+' · '+(papel?'Ahora arrastra el montón a la pala.':'¡Listo!'))
    ctx.guardar()
   }
  },soltar:()=>{ultimo=null;ctx.guardar()}}
 }
 function punto(p){
  const {origin:o,direction:v}=ctx.ray.ray
  const suelo=p.tipo==='suelo',vidrio=p.tipo==='vidrio'
  if(suelo&&v.y>=0||vidrio&&p.x*o.x<=0||!vidrio&&o.x<=0)return
  const t=suelo?(p.y-o.y)/v.y:vidrio?(p.x-o.x)/v.x:(p.z-o.z)/v.z
  if(!(t>0&&t<=3.68))return
  const x=suelo?o.x+t*v.x-p.x:vidrio?(p.z-o.z-t*v.z)*Math.sign(p.x):(o.x+t*v.x-p.x)*p.signo
  const y=suelo?o.z+t*v.z-p.z:p.y-o.y-t*v.y
  const cerca=ctx.util==='rodillo'||ctx.util==='plumilla'||ctx.util==='escoba'
  const borde=cerca?.383:.043
  if(Math.abs(x)>p.ancho*.5+borde||Math.abs(y)>p.alto*.5+borde)return
  return {x:limite(x+p.ancho/2,0,p.ancho),y:limite(y+p.alto/2,0,p.alto),t}
 }
 function colgar(p,xy){
  const tipo=ctx.util,s=p.signo
  const nueva={tipo,s,x:limite(p.x+(xy.x-p.ancho/2)*s,.58,7.82),y:limite(p.y+p.alto/2-xy.y,1.518,2.416),z:p.z+.071*s}
  const choca=d.decoracion.some(t=>t.s===s&&Math.abs(t.x-nueva.x)<.68&&Math.abs(t.y-nueva.y)<.78)
   ||(s===-1&&nueva.x>6.03&&nueva.y<2.1)
  const m=previas[tipo]
  m.visible=true;m.position.set(nueva.x,nueva.y,nueva.z);m.rotation.y=s===1?0:pi
  if(choca)return {id:'ocupado',texto:'Deja libre el soporte y separa las piezas',prioridad:81}
  return {id:'colgar'+p.id,prioridad:81,fijar:true,texto:'Arrastra hacia abajo para encajar el gancho',progreso:arrastre,gesto:g=>{
   if(g.inicio)arrastre=0
   arrastre=limite(arrastre+Math.min(28,g.dy)/63,0,1)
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
  if(!d||ctrl.moving||ctrl.player.x>8.43||ctx.enModal)return null
  const r=ctx.ray,util=ctx.util
  if(esBolsa(util)){
   if(ctrl.player.x>=0||!r.intersectObject(cubo,true).length)return {id:util,prioridad:17,texto:'Lleva la bolsa al contenedor de la vereda'}
   const x=cubo.worldToLocal(r.intersectObject(cubo,true)[0].point.clone()).x
   const hojas=util==='bolsa0'
   if((x<0)!==hojas)return {id:util+'lado',prioridad:77,texto:'Usa el compartimento '+(hojas?'HOJAS':'RESTOS')}
   return arrastrar(util,'Desliza la bolsa hacia el contenedor',()=>{
    ctx.equipar(null);avisar('Residuos retirados.')
   },{longitud:52})
  }
  if(util&&!nombres[util])return null
  if(ctrl.player.x>0){
   const soporte=herramientaDeTaller()
   if(soporte&&!(util==='rodillo'&&punto(paredes[1])?.y<paredes[1].alto))return soporte
   for(const [i,b] of bolsas.entries()){
    if(!b.visible||!r.intersectObject(b,true).length)continue
    const id=i?'bolsa3':'bolsa0'
    return {id:'tomar'+id,prioridad:73,texto:'E · Llevar bolsa de '+(i?'greda':'hojas')+' a la vereda',usar:()=>tomar(id)}
   }
   if(pedazos.visible&&r.intersectObject(pedazos,true).length)return arrastrar('recoger','Arrastra para juntar la greda rota en una bolsa',()=>avisar('E · Lleva la bolsa a la vereda.'),{longitud:68})
   if(!util||util==='llave'){
    const hit=ctx.hit()
    const t=escaparates.find(v=>!listo(v.id)&&(v.id===hit.o?.id||v.id==='caja'&&hit.o?.id==='mostrador'||v.o===hit.o?.parent))
    if(t)return arrastrar(t.id,'Arrastra la llave para ajustar · '+t.texto,()=>avisar(t.texto+' lista.'),{herramienta:'llave',longitud:99,fx:'pasos'})
   }
  }
  let mejor=null
  for(const p of paneles){
   if(p.tipo==='suelo'&&listo(p.id))continue
   if(esDeco(util)&&p.tipo!=='pared')continue
   if(p.tipo==='vidrio'&&p.m.lista()&&util!=='plumilla')continue
   const xy=punto(p)
   if(!xy||mejor&&xy.t>=mejor.xy.t)continue
   mejor={p,xy}
  }
  if(!mejor)return null
  const {p,xy}=mejor
  if(!util&&p.tipo==='pared'){
   const i=d.decoracion.findIndex(t=>t.s===p.signo&&Math.abs(t.x-(p.x+(xy.x-p.ancho/2)*p.signo))<.34&&Math.abs(t.y-(p.y+p.alto/2-xy.y))<.395)
   if(i>=0)return {id:'descolgar'+i,prioridad:64,texto:'E · Descolgar '+etiquetas[d.decoracion[i].tipo].toLowerCase(),usar:()=>{
    const [t]=d.decoracion.splice(i,1),n=galeria.children[i]
    n.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
    n.removeFromParent()
    tomar(t.tipo);ctx.guardar()
   }}
  }
  return esDeco(util)?colgar(p,xy):limpiar(p,xy)
 }
 return {iniciar,salir,foco,paso,objetivo,faltas,rueda}
}
