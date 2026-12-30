import {touches} from '../physics.js'
import {ascenso} from './ascenso.js'
import {descenso,distanciaBorde} from './descenso.js'
import {modelo} from './modelos.js'
import {claveAmiga} from '../campana/espacios.js'
import {articulos} from './catalogo.js'
import * as T from 'three'
import {clamp,acciones} from './movimiento.js'
import {equilibrio} from './equilibrio.js'
import {fuente,caricia} from './accesorios.js'
import {pelota} from './pelota.js'
import {comportamiento} from './animo.js'
import {plano,distancia,angulo,diferencia,vuelo} from './rutas.js'

const pausa=(id,duracion=2,extras)=>({id,duracion,...extras})
const salto=hasta=>({hasta})
const ir=(destino,id='paso',extras)=>({destino,id,...extras})
const cercaDe=(a,h,r)=>({x:a.x+Math.sin(h)*r,z:a.z+Math.cos(h)*r})
const dentro=q=>q.x>.07&&q.x<8.37&&q.z>.05&&q.z<9.55
const rincones=[{x:2,z:5.98},{x:4.25,z:4.6},{x:1.79,z:3.41},{x:6.33,z:7.19},
 {x:3.31,z:8.04},{x:1.68,z:1.66},{x:5.58,z:1.27},{x:7.52,z:6.85},{x:2.12,z:7.86}]
const ordenes=['llamar','acariciar','alimentar','agua','bajar','jugar','descansar','libre']
const reposo=new Set(['siesta','pan','descansar','echada'])
const aseando=new Set(['pata','cara','pecho','costado','sacudir','bostezo','estirar','arquear','amasar'])
const comiendo=new Set(['olerPlato','comer','beber','tragar','bigotes'])
const despertar=()=>[pausa('despertar',2.15),pausa('bostezo',3.27),pausa('estirar',2.52),pausa('arquear',1.45),pausa('sacudir',1.94)]
const Y=new T.Vector3(0,1,0)
export function crearAmiga({juego,scene,ctrl,objects,barrio,plantas=()=>null,avisar=()=>{},sonido=()=>{},random=Math.random}){
 const rig=equilibrio(),{gato}=rig,grupo=new T.Group(),plato=fuente(),p=gato.position
 const mano=caricia(),ovillo=pelota(),cuenco=new T.Vector3(),centro=new T.Vector3()
 const soporte=new T.Group(),cama=new T.Group()
 soporte.add(gato)
 const extras=new T.Group()
 rig.cara.add(extras)
 grupo.add(soporte,cama,plato.grupo,mano,ovillo.grupo);scene.add(grupo);grupo.visible=mano.visible=false
 const estado={},mente=comportamiento(estado),memoria=new Map(),preferencias=new Map()
 mente.reiniciar()
 const azar=lista=>lista[Math.floor(random()*lista.length)]
 const visitas=()=>[ctrl.player,...(barrio.visitantes||[])].filter(dentro)
 let mapa,apoyo,tiempo,vel,objetivo,cola,actual,ruta,trayecto,temporizador,ultimo,peticion,espera,acum,clave
 let firma='',pares=null,avisada=false,pendiente=null,personas=[],cerca=0,ultimos=new Set()
 let id,rumbo,datosSalto,rotacion,jugando=false,golpes=0,actividad='',ultimoReplan=0
 let clienteVisto,planta,interes,proximaMirada,estimulo,focoSiesta,alLado,proximoMeson
 let demoraPedido=37,revisarPlato=0
 const compras=()=>clave?juego?.leer()?.mascotas?.uso:null
 const alimento=()=>articulos.find(q=>q.id===compras()?.Comida)
 let versionUso,servido,collar,dije
 // Guardar el apoyo local, nunca la pose temporal de las manos.
 let posiciones={}
 function accesorio(id,node,w,d,h){
  const o={id,type:id,node,w,d,h,kind:'small',level:0,parent:null,shelves:[],origen:grupo,
   mascota:true,colocado(){
    posiciones[id]={padre:o.parent?.id,nivel:o.level,p:node.position.toArray(),a:node.rotation.y}
    sincronizar();guardar()
   }}
  ctrl.registrarAccesorio?.(o)
  return o
 }
 const nido=accesorio('camaAmiga',cama,.68,.62,.091)
 const fuenteDoble=accesorio('platoAmiga',plato.grupo,.4,.22,.055)
 const direccion=o=>o.node.rotation.y+(o.parent?.node.rotation.y||0)
 function sincronizar(){
  if(ctrl.moving!==nido)cama.getWorldPosition(centro)
  if(ctrl.moving!==fuenteDoble)plato.grupo.getWorldPosition(cuenco)
 }
 function reponer(o){
  const d=posiciones[o.id],padre=objects.get(d?.padre)
  const valido=d&&(!d.padre||padre?.node.visible&&!padre.prologoInactivo&&padre.shelves[d.nivel])&&
   Array.isArray(d.p)&&d.p.length===3&&d.p.every(Number.isFinite)&&Number.isFinite(d.a)
  o.parent=valido&&padre||null;o.level=valido?d.nivel:0
  ;(o.parent?.node||grupo).add(o.node)
  o.node.rotation.set(0,valido?d.a:0,0)
  if(valido)o.node.position.fromArray(d.p)
  else delete posiciones[o.id]
  return valido
 }
 function colocarCama(){
  cama.visible=!!cama.children.length
  if(!cama.visible||ctrl.moving===nido)return
  if(!posiciones[nido.id]&&!mapa.libre(cama.position,.41)){
   const sitio=rincones.find(q=>distancia(q,cuenco)>.82&&mapa.libre(q,.41))
   cama.visible=!!sitio
   if(sitio)cama.position.set(sitio.x,0,sitio.z)
  }
  sincronizar()
 }
 function vestir(){
  const uso=compras()||{}
  const firma=[uso.lazo,uso.medalla,uso.Camas,uso.Pelotas].join('/')
  if(firma===versionUso)return
  versionUso=firma
  extras.clear();cama.clear()
  if(uso.lazo){
   const rosa=modelo('lazo')
   rosa.position.set(-3.9,34.75,23.85);rosa.rotation.set(-.38,-.38,.21)
   extras.add(rosa)
  }
  if(collar)gato.remove(collar,dije)
  collar=dije=null
  if(uso.medalla){
   collar=modelo('correa')
   // El herraje pivota en la argolla cuando Amiga apoya el cuello en el suelo.
   dije=new T.Group()
   const medalla=modelo('dije')
   medalla.position.z=-7.96
   dije.add(medalla)
   gato.add(collar,dije);collar.visible=dije.visible=false
  }
  const metros=id=>{
   const o=modelo(id);o.scale.setScalar(.01);return o
  }
  if(uso.Camas)cama.add(metros(uso.Camas))
  colocarCama()
  ovillo.cambiar(uso.Pelotas?metros(uso.Pelotas):null)
 }
 function servirComida(){
  const q=alimento()
  if(q){
   const r=juego.accion('mascotas',{modo:'servir',id:q.id})
   if(!r.ok){avisar(r.mensaje);return false}
  }
  servido=q?.id
  estado.comida=q?1:2
  mostrarRaciones();guardar()
  avisar((q?.nombre||'Croquetas')+' en el plato de Amiga.')
  return true
 }
 function guardar(){
  if(!clave)return
  const sitios=Object.fromEntries(preferencias)
  try{localStorage.setItem(clave,JSON.stringify({...estado,sitios,servido,posiciones}))}catch{}
 }
 function libreDeGente(q,r=.51){return personas.every(v=>distancia(q,v)>=r)}
 function sitioPlato(){
  const lugares=[2.4,3.8,4.75,1.85,6.13,7.15,1.5,5.32]
  for(const z of [9.18,8.55,7.93,7.22,6.28,4.17,2.7,1.65])for(const x of lugares)
   if(mapa.libre({x,z},.32)&&mapa.libre({x,z:z-.31},.37)){
    plato.grupo.position.set(x,0,z);sincronizar();return
   }
  const q=rincones.find(q=>mapa.libre(q,.31))||rincones[0]
  plato.grupo.position.set(q.x,0,q.z);sincronizar()
 }
 function sitioOvillo(){
  const opciones=[{x:3.78,z:5.12},{x:2.11,z:6.12},{x:4.03,z:3.55},...rincones]
  const q=opciones.find(q=>mapa.libre(q,.46)&&libreDeGente(q,.52)&&distancia(q,cuenco)>.68&&distancia(q,p)>.42)
  if(q)ovillo.reiniciar(q)
  ovillo.grupo.visible=!!q
 }
 // Contacto suave con la vereda y el piso, también en días cubiertos.
 // Una sola malla toma la altura de cada pata del esqueleto.
 const patas=Array.from({length:4},()=>new T.Vector3())
 const sombra=new T.Mesh(new T.PlaneGeometry(.72,.94),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{patas:{value:patas}},
  vertexShader:`varying vec2 p;
   void main(){
    p=vec2(position.x,-position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 p;
   uniform vec3 patas[4];
   void main(){
    vec2 q=p*vec2(8.,4.9);
    float a=.22*exp(-dot(q,q));
    for(int i=0;i<4;i++){
     vec2 d=(p-patas[i].xz)*vec2(29.,24.);
     a+=.44*exp(-dot(d,d))*clamp((.058-patas[i].y)*24.,0.,1.);
    }
    gl_FragColor=vec4(.115,.074,.042,a);
   }`
 }))
 sombra.visible=false;soporte.add(sombra)
 function contacto(pies){
  sombra.visible=p.y<.009&&soporte.position.y<.008
  if(!sombra.visible)return
  sombra.position.set(p.x,.0015,p.z)
  sombra.rotation.set(-Math.PI/2,gato.rotation.y,0,'YXZ')
  for(let i=0;i<4;i++)patas[i].copy(pies[i]).multiplyScalar(.01)
 }
 const retrato=new T.Vector3()
 function actuar(dt,accion,x,z,angulo,vel,mirada={}){
  if(soporte.parent!==scene)scene.add(soporte)
  grupo.visible=false
  p.set(x,.002,z);gato.rotation.y=angulo
  const pose=rig.paso(dt,accion,{suelo:{x,z,rumbo:angulo},vel,emocion:'curiosa',...mirada})
  contacto(pose.pies)
  retrato.copy(pose.cabeza).multiplyScalar(.01).applyAxisAngle(Y,angulo).add(p)
 }
 function retirar(){
  grupo.add(soporte);sombra.visible=false
 }
 function recibir(){
  grupo.add(soporte);grupo.visible=true;avisada=true
  actualizarMapa()
  encadenar([pausa('curiosa',2.4),pausa('sentada',6),pausa('lenta',2.7)])
 }
 function iniciar(campana){
  retirar()
  clienteVisto=planta=interes=estimulo=focoSiesta=null
  proximaMirada=0;alLado=false;proximoMeson=42
  guardar();clave=campana?claveAmiga(campana):null
  let datos
  try{if(clave)datos=JSON.parse(localStorage.getItem(clave))}catch{}
  mente.reiniciar(datos)
  rig.reiniciar()
  preferencias.clear();memoria.clear()
  for(let i=0;i<rincones.length;i++)if(Number.isFinite(datos?.sitios?.[i]))preferencias.set(i,clamp(datos.sitios[i]))
  grupo.visible=true;mano.visible=false
  firma='';mapa=null;personas=visitas();ultimos=new Set(personas);cerca=0
  posiciones=datos?.posiciones||{}
  cama.clear();cama.position.set(0,0,0);reponer(nido)
  actualizarMapa()
  if(!reponer(fuenteDoble))sitioPlato()
  sincronizar()
  servido=datos?.servido;versionUso=null;soporte.position.y=0;vestir()
  id='sentada';datosSalto=null;actividad='';rotacion=0;golpes=0
  const inicio=[{x:2.42,z:4.55},...rincones,...mapa.sitios.map(s=>s.base)].find(q=>mapa.libre(q))||rincones[0]
  p.set(inicio.x,.002,inicio.z);gato.rotation.y=-1.47
  sitioOvillo()
  apoyo=trayecto=actual=objetivo=pendiente=null;cola=[pausa('sentada',3.2),pausa('escuchar',1.9)];ruta=[]
  avisada=jugando=false
  demoraPedido=37;revisarPlato=0
  pendienteTiempo=0
  tiempo=vel=temporizador=peticion=espera=acum=ultimoReplan=0;ultimo=''
  rig.paso(0,'sentada',{inmediato:true,emocion:mente.emocion})
  mostrarRaciones()
 }
 function actualizarMapa(){
  // No reconstruir las superficies ni barrer las parábolas si nada cambió.
  let version=''
  for(const o of objects.values()){
   if(!o.node.visible||o.prologoInactivo||(o.parent||o).node.position.x>8.6)continue
   const pos=o.node.position
   if(o.id==='mostrador')for(const n of o.node.children)if(n.visible&&n.userData.plantaEntregada)
    version+='entrega|'+n.position.x+','+n.position.z+';'
   version+=o.id+'|'+(o.parent?.id||'-')+'|'+pos.x+','+pos.z+','+o.node.rotation.y+','+o.h+','+o.w+','+o.d+','+!!o.moduloLavado?.visible+';'
  }
  if(mapa&&firma===version)return false
  firma=version;mapa=plano(objects);pares=null;colocarCama()
  return true
 }
 function junto(q,r=.79){
  for(let i=0;i<16;i++){
   const h=angulo(q,p)+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8
   const b=cercaDe(q,h,r)
   if(mapa.libre(b,.28)&&libreDeGente(b,.44)&&distancia(b,cuenco)>.31)return b
  }
 }
 function baseSegura(){
  const o=objects.get(apoyo?.id)
  const valido=q=>q&&mapa.espacio(q,.4)&&libreDeGente(q,.56)&&distancia(q,cuenco)>.36&&
   (o&&p.y>.5?mapa.bajadaLibre(o,p,q,personas):mapa.saltoLibre(p,{...q,y:0}))
  if(valido(apoyo?.base))return apoyo.base
  for(const d of [1.2,1.47,.95,1.75])for(let i=0;i<16;i++){
   const q=cercaDe(p,gato.rotation.y+i*Math.PI/8,d)
   if(valido(q))return {...q,y:0}
  }
 }
 function excursion(){
  const posibles=mapa.sitios.filter(s=>s.id!==ctrl.moving?.id&&libreDeGente(s.base,.55))
  if(!pares){
   pares=[]
   for(const a of mapa.sitios)for(const b of mapa.sitios)
    if(a.id!==b.id&&mapa.saltoLibre(a,b))pares.push([a,b])
  }
  const [a,b]=azar(pares.filter(([a,b])=>posibles.includes(a)&&posibles.includes(b)))||[azar(posibles)]
  if(!a)return []
  const pasos=[ir(a.base,'prisa'),salto(a),pausa('vigilar',3.1+random()*1.6)]
  if(b)pasos.push(salto(b),pausa('punta',2.55))
  pasos.push(salto((b||a).base),pausa('atenta',1.3))
  return pasos
 }
 function acceso(o,q){
  if(!o.parent&&!mapa.libre(q,.21))return
  if(!o.parent)return [ir(q,o===nido?'volver':'prisa',{plato:o===fuenteDoble,accesorio:o})]
  const destino={...q,id:o.parent.id,accesorio:o}
  for(const r of [1.24,1.58,1.88])for(let i=0;i<16;i++){
   const base={...cercaDe(q,i*Math.PI/8,r),y:0}
   if(mapa.libre(base,.28)&&libreDeGente(base,.5)&&mapa.saltoLibre(base,destino)&&mapa.ruta(p,base,personas).length)
    return [ir(base,'volver',{accesorio:o}),salto({...destino,base})]
  }
 }
 function comer(agua){
  const o=fuenteDoble,a=direccion(o)
  const boca=cercaDe(cuenco,a+Math.PI/2,agua?.095:-.095)
  for(const rumbo of [a,a+Math.PI,a+Math.PI/2,a-Math.PI/2]){
   const q={...cercaDe(boca,rumbo,-.29),y:cuenco.y}
   if(o.parent){
    const b=o.parent.shelves[o.level],v=o.parent.node.worldToLocal(new T.Vector3(q.x,q.y,q.z))
    if(Math.abs(v.x)+.15>b.w/2||Math.abs(v.z)+.15>b.d/2)continue
    if([...objects.values(),nido].some(k=>k.parent===o.parent&&k.node.visible&&distancia(v,k.node.position)<.16+Math.max(k.w,k.d)/2))continue
   }else if(!mapa.libre(q,.22))continue
   const camino=ctrl.moving!==o&&(!o.parent||ctrl.moving!==o.parent)&&acceso(o,q)
   if(!camino)continue
   return [...camino,...[
   pausa('olerPlato',1.65),pausa(agua?'beber':'comer',agua?4.7:5.2),pausa('tragar',1.3),pausa('bigotes',1.9)].map(t=>({...t,rumbo,plato:true}))]
  }
  revisarPlato=tiempo+8
  avisar('Deja espacio junto al plato para que Amiga pueda acercarse.')
  return [pausa('escuchar')]
 }
 function rincon(descanso){
  let mejor=-Infinity,lugar
  for(const [i,q] of rincones.entries()){
   if(!mapa.libre(q,.34)||!libreDeGente(q,.75)||distancia(q,cuenco)<.88)continue
   const d=distancia(p,q),aislamiento=personas.reduce((m,v)=>Math.min(m,distancia(v,q)),3)
   const gusto=preferencias.get(i)||0
   const valor=random()+(descanso?aislamiento*.79+gusto*1.35-d*.14:Math.min(2,d)*.57-gusto*.4)
   if(valor>mejor){lugar={q,i};mejor=valor}
  }
  return lugar
 }
 function lugarMeson(){
  const opciones=mapa.sitios.filter(s=>s.derecha&&destinoValido(s)&&libreDeGente(s.base,.54))
  opciones.sort((a,b)=>Number(b.central)-Number(a.central))
  return opciones.find(s=>pasilloSubidaLibre(s.base,s,personas)&&mapa.ruta(p,s.base,personas).length)
 }
 function dormitar(rumbo){
  return [pausa('pan',2.85,{rumbo}),pausa('siesta',112+random()*84,{meson:true,rumbo}),
   pausa('despertar',1.87),pausa('estirar',1.48)]
 }
 function sueno(){
  // Se respeta la cama comprada. Sin cama también puede ir al mesón
  // entre clientes, si está libre y hace tiempo que no descansa allí.
  if(!cama.visible&&(actividad==='descansar'||tiempo>proximoMeson)&&estado.estres<.58){
   const sitio=lugarMeson()
   if(sitio){
    const rumbo=angulo(sitio,objects.get('mostrador').node.position)
    return [ir(sitio.base,'volver'),salto(sitio),...dormitar(rumbo)]
   }
  }
  const camino=cama.visible&&ctrl.moving!==nido&&(!nido.parent||ctrl.moving!==nido.parent)&&acceso(nido,centro)
  const zona=camino?null:rincon(true)
  const plan=[pausa('amasar',2.7),pausa('pan',3.3),pausa('descansar',2.5),
   pausa('siesta',10+random()*8+10*(1-estado.energia),{lugar:zona?.i}),...despertar()]
  if(camino)return [...camino,...plan.map(t=>({...t,rumbo:direccion(nido),accesorio:nido}))]
  return [...(zona&&distancia(p,zona.q)>.31?[ir(zona.q,'volver')]:[]),...plan]
 }
 function aseo(){
  const lado=azar(['pecho','costado'])
  const plan=[pausa('sentada',.82),pausa('pata',5.94)]
  if(random()<.68)plan.push(pausa('pata',1.65),pausa('cara',1.43))
  return [...plan,pausa(lado,2.85),pausa('bigotes',1.47),pausa('sacudir',1.97)]
 }
 function paseo(){
  const lugar=rincon(false)
  if(!lugar)return [pausa('escuchar')]
  const corto=distancia(p,lugar.q)<2.3
  const plan=[ir(lugar.q,azar(['paso','paso','prisa',corto?'rastro':'sigilo'])),pausa('oliendo',1.91,{lugar:lugar.i})]
  if(estado.juego>.34&&random()<.24)plan.push(pausa('jugar',1.32))
  return [...plan,pausa(azar(['curiosa','echada','escuchar','quieta']),3.25)]
 }
 function visita(q){
  const hasta=junto(q,q===ctrl.player?.71:.96)
  const origen={x:p.x,z:p.z}
  const plan=[pausa('escuchar',.71)]
  if(hasta&&distancia(q,p)>1.31)plan.push(ir(hasta,'saludar',{seguir:q}))
  plan.push(pausa('saludo',1.5),pausa('lenta',2.88))
  if(q===ctrl.player&&estado.confianza>.42)plan.push(pausa('frotar',1.97))
  if(hasta&&distancia(origen,hasta)>1.05)plan.push(ir(origen,'volver'))
  return plan
 }
 // La posición de ataque se resuelve en el plano de la pata izquierda.
 // Comprobar varios ángulos permite recuperar el ovillo junto a la pared.
 function ataque(continuar){
  if(!ovillo.grupo.visible)sitioOvillo()
  if(!ovillo.grupo.visible)return []
  const q=ovillo.pos,d=distancia(p,q)
  let mejor=-Infinity,desde,rumbo
  // El alcance del carpo deja los dedos delante de la muñeca. Alinear el
  // exterior de la lana con los dedos evita que la pata cruce su centro.
  const h=angulo(p,q),alcance=.242+ovillo.radio
  for(let i=0;i<16;i++){
   const a=h+Math.atan2(.048,alcance)+Math.PI/8*i
   const b={x:q.x+.048*Math.cos(a)-alcance*Math.sin(a),z:q.z-.048*Math.sin(a)-alcance*Math.cos(a)}
   if(!mapa.libre(b,.226)||!libreDeGente(b,.47)||distancia(b,cuenco)<.35)continue
   const despejado=mapa.tramo(q,cercaDe(q,a,.72),.055,personas)
   const valor=(despejado?1.35:0)-distancia(b,p)-.2*Math.abs(diferencia(h,a))
   if(valor>mejor){mejor=valor;desde=b;rumbo=a}
  }
  if(!desde)return []
  const plan=[]
  if(d>1.35){
   const aprox=cercaDe(desde,angulo(desde,p),.63)
   if(mapa.libre(aprox,.25)&&libreDeGente(aprox)&&mapa.tramo(aprox,desde,.215,personas))
    plan.push(ir(aprox,continuar||d>2.8?'carrera':'trote'))
  }
  plan.push(ir(desde,'sigilo'),pausa('acecho',.74+random()*.49,{rumbo}),pausa('toque',.68,{rumbo}))
  return plan
 }
 function jugar(){
  if(ovillo.grupo.visible&&ovillo.rapidez>.05){
   jugando=true;golpes=2+Math.floor(random()*3)
   return [pausa('curiosa',.29),{cazar:true}]
  }
  const plan=ataque(false)
  if(!plan.length)return [pausa('curiosa')]
  jugando=true;golpes=2+Math.floor(random()*3)
  return plan
 }
 function golpear(pie){
  const h=gato.rotation.y
  const centro=pie.clone().multiplyScalar(.01).applyAxisAngle(Y,h).add(p)
  if(centro.distanceTo(ovillo.pos)<ovillo.radio+.035){
   ovillo.impulsar(h+(random()-.5)*.73,1.56+random()*.44)
   mente.recompensa('toque')
  }
  golpes--
  // Una pausa corta, luego arranque detrás del juguete. Se apunta de nuevo
  // cuando éste ya ha frenado, incluso si rebotó durante la persecución.
  cola.push(pausa('curiosa',.38),{cazar:true})
 }
 function perseguir(){
  const d=distancia(p,ovillo.pos)
  if(d>.83){
   const b=cercaDe(ovillo.pos,angulo(ovillo.pos,p),.24)
   if(mapa.libre(b,.24)&&libreDeGente(b))cola.push(ir(b,'carrera'))
  }
  cola.push(pausa('atenta',.43),{reintentar:true})
 }
 function decidir(){
  if(apoyo){
   const base=baseSegura()
   return base?[salto(base)]:[pausa('vigilar',1.3)]
  }
  const player=ctrl.player,opciones=[]
  const proponer=(valor,nombre,plan)=>{
   const tiempoDesde=tiempo-(memoria.get(nombre)??-100)
   const novedad=nombre===ultimo?.17:clamp(tiempoDesde/33,.4,1)
   opciones.push({valor:valor*novedad*(.72+.56*random()),nombre,plan})
  }
  const {hambre,sed,comida,agua,estres,confianza,juego,energia,curiosidad,afecto}=estado
  if(!peticion&&(hambre>.59&&!comida||sed>.6&&!agua)&&dentro(player)){
   const q=junto(player)
   if(q)return [ir(q,'trote',{seguir:player}),pausa('pedir',4.45),pausa('mirar',2.1)]
  }
  if(tiempo>=revisarPlato&&(sed>.61&&agua||hambre>.65&&comida))return comer(agua>0&&(sed>=hambre||!comida||hambre<=.65))
  if(estres>.64||estado.saturacion>.8){
   const q=rincon(true)
   return [...(q?[ir(q.q,'prisa')]:[]),pausa('escuchar'),pausa('pan',6.1)]
  }
  if(energia<.21)return sueno()
  if(objetivo&&distancia(objetivo,p)<2.7)proponer(1+confianza*1.7,'saludo',()=>visita(objetivo))
  if(dentro(player)&&junto(player)&&afecto>.47)proponer(.32+afecto*2.4,'visita',()=>visita(player))
  if(energia>.32&&juego>.26)proponer(juego*4.1,'jugar',jugar)
  if(energia>.35&&mapa.sitios.length)proponer(.54+curiosidad*1.55,'salto',excursion)
  proponer(1.18,'aseo',aseo)
  proponer(Math.max(0,1-energia)*2.74,'siesta',sueno)
  proponer(.68+curiosidad*1.47,'paseo',paseo)
  const mejor=opciones.sort((a,b)=>b.valor-a.valor)[0]
  ultimo=actividad=mejor.nombre;memoria.set(ultimo,tiempo)
  return mejor.plan()
 }
 function encadenar(plan){
  planta=focoSiesta=estimulo=null
  cola=plan.slice();pendiente=null;jugando=false;golpes=0;actividad=''
  // Una orden de laboratorio tampoco debe dejarla detenida en mitad del salto.
  if(!trayecto){actual=null;ruta=[];espera=0}
 }
 function cancelar(){
  if(actual?.plato)revisarPlato=tiempo+8
  if(cola.some(p=>p.id==='pedir'))peticion=8
  trayecto=null;encadenar([pausa('escuchar',1.1)])
 }
 function siguiente(){
  if(!cola.length){jugando=false;actividad='';cola=decidir()}
  if(cola[0]?.cazar){cola.shift();perseguir()}
  if(cola[0]?.reintentar){
   cola.shift()
   if(ovillo.rapidez>.05)cola.push(pausa('acecho',.25),{reintentar:true})
   else if(golpes>0&&estado.energia>.2)cola.push(...ataque(true))
   if(!cola.length){jugando=false;cola.push(pausa('oliendo',1.36),pausa('lenta',2.25))}
  }
  actual=cola.shift()||pausa('quieta')
  temporizador=espera=0
  if(actual.destino){
   ruta=mapa.ruta(p,actual.destino,personas)
   if(!ruta.length){cancelar();return}
  }else if(actual.hasta){
   const b=actual.hasta
   actualizarMapa()
   const origen=!b.id&&apoyo&&objects.get(apoyo.id)
   const baja=origen&&p.y>.5
   if(!destinoValido(b)||(baja?!mapa.bajadaLibre(origen,p,b,personas):!mapa.saltoLibre(apoyo||p,b))){cancelar();return}
   const inicio=p.clone(),fin={...b,y:b.y+.002}
   const caida=baja&&descenso(inicio,fin,distanciaBorde(origen,inicio,fin))
   const subida=!apoyo&&b.id&&!b.accesorio&&ascenso(inicio,fin,distanciaBorde(objects.get(b.id),fin,inicio))
   trayecto=subida?{subida,inicio,fin,tiempo:-.14}:caida?{caida,inicio,fin,tiempo:-.29}:{...vuelo(inicio,fin),inicio,fin,tiempo:-.39}
   actual={id:b.id?apoyo?'cruzar':'subir':'bajar',hasta:b}
  }else if(actual.meson){
   actividad='meson'
   proximoMeson=tiempo+actual.duracion+48
   // Reanudar el tiempo que quedaba después de cada mirada.
   proximaMirada=tiempo+14+random()*13
   focoSiesta=estimulo=null
   alLado=distancia(ctrl.player,p)<1.12
  }else if(actual.id==='pedir'){
   // Si no se repone el plato, espaciar los recordatorios mientras juega.
   peticion=demoraPedido;demoraPedido=Math.min(160,demoraPedido*1.7)
   const alimento=estado.hambre>.59&&!estado.comida,bebida=estado.sed>.6&&!estado.agua
   avisar('Amiga pide '+(alimento&&bebida?'comida y agua':alimento?'comida':'agua')+'. Abre la rueda o pulsa F7.')
  }else if(actual.id==='caricia'){
   if(ctrl.moving||distancia(ctrl.player,p)>1.22){avisar('Acércate a Amiga con las manos libres.');cancelar();return}
   if(!mente.acariciar()){avisar('Amiga quiere un poco de espacio.');encadenar([]);return}
   avisar('Acaricias a Amiga.')
  }
 }
 function terminar(){
  if(id==='comer'||id==='beber'){
   if(id==='comer'){estado.hambre=.03;estado.comida=Math.max(0,estado.comida-1)}
   else{estado.sed=.02;estado.agua=Math.max(0,estado.agua-1)}
   mente.recompensa(id);guardar()
  }
  if(actual.lugar!==undefined){
   const k=actual.lugar
   preferencias.set(k,clamp((preferencias.get(k)||0)+(id==='siesta'?.24:.06)))
  }
  actual=null
 }
 function orden(nombre){
  if(!grupo.visible||!ordenes.includes(nombre))return false
  if(trayecto){pendiente=nombre;return true}
  mirarAlrededor()
  const requiereJugador=nombre==='llamar'||nombre==='acariciar'
  if(requiereJugador&&!dentro(ctrl.player)){avisar('Amiga te espera dentro de la tienda.');return false}
  if(nombre==='acariciar'&&ctrl.moving){avisar('Deja libre la mano antes de acariciarla.');return false}
  if(nombre==='libre'){
   encadenar([pausa('escuchar',.85)])
   avisar('Amiga sigue a su aire.');return true
  }
  const cercaJugador=distancia(p,ctrl.player)<1.16
  if(apoyo?.id==='mostrador'&&nombre==='descansar'){
   encadenar(dormitar(gato.rotation.y));actividad='meson'
   avisar('Amiga se acomoda en el mesón.');return true
  }
  if(nombre==='acariciar'&&cercaJugador&&apoyo?.id==='mostrador'&&(actual?.meson||id==='vistazo'||id==='mimo')){
   if(id==='mimo')return true
   if(!mente.acariciar()){avisar('Amiga quiere un poco de espacio.');return false}
   if(actual?.meson)guardarSiesta()
   focoSiesta=ctrl.player
   actual=pausa('mimo',3.15);temporizador=0
   avisar('Amiga se acurruca bajo tu mano.');return true
  }
  const bajar=apoyo&&!(nombre==='acariciar'&&cercaJugador)
  if(nombre==='bajar'&&!apoyo){avisar('Amiga ya está en el suelo.');return false}
  const base=bajar?baseSegura():null
  if(bajar&&!base){avisar('Deja un poco de espacio para que Amiga pueda bajar.');return false}
  const acercar=requiereJugador&&distancia(base||p,ctrl.player)>=1.16
  const destino=acercar?junto(ctrl.player,.71):null
  if(acercar&&!destino){avisar('Amiga no encuentra un paso libre hasta ti.');return false}
  encadenar(base?[...(id==='siesta'?[pausa('vistazo',.42)]:[]),salto(base)]:[])
  actividad=nombre
  if(nombre==='bajar'){
   cola.push(pausa('saludo',1.6));avisar('Amiga va a bajar.')
  }else if(requiereJugador){
   if(destino)cola.push(ir(destino,'trote',{seguir:ctrl.player}))
   if(nombre==='acariciar')cola.push(pausa('caricia',3.15),pausa('lenta',2.9),pausa('frotar',1.93))
   else{
    cola.push(pausa('maullar',2.2),pausa('sentada',4))
    avisar('Llamaste a Amiga. Con K puedes acariciarla de cerca.')
   }
  }else if(nombre==='alimentar'||nombre==='agua'){
   const agua=nombre==='agua'
   if(agua)estado.agua=3
   else if(!servirComida())return false
   peticion=0;demoraPedido=37;revisarPlato=0;guardar();mostrarRaciones()
   cola.push(...comer(agua))
   if(agua)avisar('Agua fresca en el bebedero.')
  }else if(nombre==='descansar'){
   const plan=sueno();cola.push(...plan);avisar(plan.some(t=>t.meson)?'Amiga va a dormir al mesón.':plan.some(t=>t.accesorio===nido)?'Amiga va a su cama.':'Amiga buscará un rincón tranquilo.')
  }else if(nombre==='jugar'){
   cola.push(...jugar());avisar(jugando?'Amiga ha visto su juguete.':'Dale espacio para jugar.')
  }
  return true
 }
 function llamar(){
  return orden(distancia(p,ctrl.player)<1.16&&!ctrl.moving?'acariciar':'llamar')
 }
 function servir(){
  if(!grupo.visible)return
  estado.agua=3
  if(estado.sed>estado.hambre){
   servirComida();orden('agua')
  }else orden('alimentar')
 }
 function destinoValido(b){
  if(!libreDeGente(b,.39))return false
  if(!b.id)return mapa.libre(b)&&distancia(cuenco,b)>.29
  if(!b.accesorio&&[nido,fuenteDoble].some(o=>o.parent?.id===b.id&&o.node.visible&&
    distancia(b,o===nido?centro:cuenco)<o.w/2+.2))return false
  if(b.accesorio)return b.accesorio.parent?.id===b.id&&ctrl.moving!==b.accesorio&&ctrl.moving?.id!==b.id
  return b.id!==ctrl.moving?.id&&mapa.sitios.some(q=>q.id===b.id&&distancia(b,q)<.02)
 }
 // Una decisión por atención. El eje local −Z queda a la derecha de quien cobra.
 function visitarMeson(){
  const cliente=barrio.listo?barrio.clienteId:null
  if(cliente===clienteVisto)return
  clienteVisto=cliente
  if(cliente!=null&&actual?.meson)estimulo=objetivo||objects.get('mostrador')?.node.position
  if(cliente==null||actividad==='meson'||Math.max(estado.hambre,estado.sed)>.8||random()>=.88)return
  if(apoyo||trayecto||pendiente||ordenes.includes(actividad)||jugando||
     reposo.has(id)||comiendo.has(id)||actual?.plato||cola.some(q=>q.plato))return
  const sitio=lugarMeson()
  if(!sitio)return
  const centro=objects.get('mostrador').node.position
  const rumbo=angulo(sitio,centro)
  const plan=[ir(sitio.base,'trote'),salto(sitio),pausa('atenta',1.1,{rumbo})]
  interes=random()
  plan.push(pausa('sentada',5+random()*8,{rumbo,observar:true}))
  if(random()<.94)plan.push(...dormitar(rumbo))
  else plan.push(pausa('sentada',6+random()*13,{rumbo}))
  encadenar(plan);actividad='meson'
 }
 function guardarSiesta(){
  const quedan=actual.duracion-temporizador
  if(quedan>0)cola.unshift({...actual,duracion:quedan})
 }
 function vigilarSiesta(){
  if(!actual?.meson||!apoyo)return
  if(Math.max(estado.sed,estado.hambre)>.83||estado.estres>.76){
   encadenar([pausa('despertar',1.42)])
   return
  }
  const cerca=distancia(ctrl.player,p)<1.12
  if(cerca&&!alLado)estimulo=ctrl.player
  alLado=cerca
  // Una persona que permanece junto al mesón no la despierta en cada barrido.
  if(temporizador<3.5||(!estimulo&&tiempo<proximaMirada)||actual.duracion-temporizador<3)return
  focoSiesta=estimulo||objetivo||objects.get('mostrador')?.node.position
  estimulo=null
  guardarSiesta()
  actual=pausa('vistazo',2.35+1.15*random())
  temporizador=0
 }
 function observarPlanta(){
  planta=null
  if(!actual?.observar||!apoyo||interes>=.8)return
  let mejor=Infinity
  function considerar(node,h){
   const q=node.getWorldPosition(new T.Vector3())
   const d=distancia(p,q)
   if(d<mejor){mejor=d;planta=q;planta.y+=h+.08}
  }
  for(const node of objects.get('mostrador').node.children)
   if(node.visible&&node.userData.plantaEntregada)considerar(node,.24)
  for(const k of Object.keys(plantas()||{})){
   const o=objects.get(k)
   if(!o?.node.visible||o===ctrl.moving)continue
   let raiz=o
   while(raiz.parent)raiz=raiz.parent
   if(raiz.id!=='mostrador')continue
   considerar(o.node,o.h||.15)
  }
 }
 function mirarAlrededor(){
  personas=visitas()
  const cambio=actualizarMapa()
  if(cambio){
   if(!posiciones[fuenteDoble.id]&&ctrl.moving!==fuenteDoble&&!mapa.libre(cuenco,.25)){
    sitioPlato()
    if(actual?.plato||comiendo.has(id))cancelar()
   }
   if(!mapa.libre(ovillo.pos,ovillo.radio)){
    sitioOvillo()
    if(jugando&&!trayecto)cancelar()
   }
   if(apoyo&&!apoyo.accesorio&&!trayecto&&!mapa.sitios.some(q=>q.id===apoyo.id&&distancia(apoyo,q)<.015)){
    const salida=baseSegura()
    if(salida)encadenar([salto(salida)])
   }
  }
  let min=3.35
  objetivo=null;cerca=0
  for(const v of personas){
   const d=distancia(p,v)
   if(d<1.08)cerca++
   if(d<min){objetivo=v;min=d}
   if(d<3&&!ultimos.has(v))mente.novedad(d<.98)
  }
  ultimos=new Set(personas)
  if(!avisada&&clave&&distancia(ctrl.player,p)<2.6){
   avisada=true;avisar('Amiga · Clic en la rueda para elegir una acción · K para llamarla')
  }
  if(trayecto)return
  visitarMeson()
  vigilarSiesta()
  observarPlanta()
  if(actividad!=='meson'&&objetivo&&min<.74&&actual?.id==='siesta'){encadenar(despertar());mente.novedad();return}
  if(!apoyo&&!ruta.length&&!mapa.libre(p,.12)){
   const seguro=junto(p,.69)
   if(seguro){encadenar([]);actual=ir(seguro,'prisa');ruta=[seguro];temporizador=0}
  }
  if(actual?.seguir&&tiempo-ultimoReplan>.53&&distancia(actual.seguir,actual.destino)>1.17){
   if(!dentro(actual.seguir)){cancelar();return}
   const meta=junto(actual.seguir,.71)
   if(meta){actual.destino=meta;replanificar()}
  }else if(cambio&&ruta.length&&actual.destino)replanificar()
 }
 function replanificar(){
  ultimoReplan=tiempo
  const nuevos=mapa.ruta(p,actual.destino,personas)
  if(nuevos.length){ruta=nuevos;return true}
  return false
 }
 function avanzar(dt){
  // Pasar al siguiente tramo tan pronto como esté a la vista. Volver al
  // vértice exacto después de redondear una esquina la haría girar en bucle.
  while(ruta.length>1&&distancia(p,ruta[0])<.32&&mapa.tramo(p,ruta[1],.345,personas))ruta.shift()
  const a=ruta[0],d=distancia(a,p),fin=ruta.length===1
  if(d<(fin?.013:.066)){
   ruta.shift()
   if(!ruta.length){vel=0;terminar()}
   return
  }
  rumbo=angulo(p,a)
  if(!fin&&d<.37){
   // Apuntar un poco más allá del vértice. Nunca recortar una esquina ocupada.
   const t=clamp(1-d/.37),otro=ruta[1],adelanto=cercaDe(a,angulo(a,otro),Math.min(.205,d*.73,distancia(a,otro))*t)
   if(mapa.tramo(p,adelanto,.34,personas))rumbo=angulo(p,adelanto)
  }
  const giro=Math.abs(diferencia(gato.rotation.y,rumbo))
  const librePaso=actividad==='paseo'&&(id==='paso'||id==='rastro'||id==='sigilo')
  const limite=librePaso?acciones[id][1].vel*rig.ritmo():id==='paso'?.55:id==='prisa'?1.04:acciones[id]?.[1].vel||.59
  const despejado=b=>personas.every(q=>distancia(b,q)>.50||distancia(q,b)>=distancia(q,p))
  const libre=despejado(cercaDe(p,rumbo,Math.min(d,.078)))
  const aceleracion=id==='carrera'?6.18:2.31
  const deseada=libre?Math.min(limite,Math.sqrt(2*aceleracion*d+(fin?0:.15)))*clamp(1-giro/1.39):0
  vel+=clamp(deseada-vel,-(aceleracion+.86)*dt,aceleracion*dt)
  const alcance=Math.min(d,vel*dt),dir=gato.rotation.y+diferencia(gato.rotation.y,rumbo)*.46
  let b=cercaDe(p,dir,alcance)
  // El giro puede ensanchar el arco unos centímetros al pasar una esquina.
  // Deslizarse por la tangente hasta recuperar la línea de avance.
  const radio=fin&&d<.32&&!mapa.espacio(a,.33)?.205:.325
  if(libre&&!mapa.espacio(b,radio)&&mapa.espacio(p,radio)){
   for(const lado of [0,.53,-.53,1.05,-1.05]){
    const v=cercaDe(p,rumbo+lado,alcance)
    if(mapa.espacio(v,radio)&&despejado(v)){b=v;break}
   }
  }
  if(libre&&despejado(b)&&(mapa.espacio(b,radio)||!mapa.espacio(p,radio))){
   p.x=b.x;p.z=b.z;espera=0
  }else{
   vel=0;espera+=dt
   if(espera>.24&&tiempo-ultimoReplan>.48)replanificar()
   if(espera>1.35){cancelar();return}
  }
  if(temporizador>34)cancelar()
 }
 function pasilloSubidaLibre(a,b,gente){
  const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz
  return gente.every(v=>{
   const t=clamp(((v.x-a.x)*dx+(v.z-a.z)*dz)/l2)
   return Math.hypot(v.x-a.x-t*dx,v.z-a.z-t*dz)>.52
  })
 }
 function volar(dt){
  const j=trayecto
  rumbo=angulo(j.inicio,j.fin)
  if(j.subida){
   const d=j.subida
   vel=0
   if(j.tiempo>-.139||Math.abs(diferencia(gato.rotation.y,rumbo))<.074)j.tiempo+=dt
   // Revisar el pasillo justo antes de impulsar, sin cancelar un salto
   // que ya está en vuelo. Una persona puede entrar entre dos barridos.
   const decide=j.tiempo>=d.impulso&&j.tiempo-dt<d.impulso
   if(decide){actualizarMapa();personas=visitas()}
   if((j.tiempo<d.impulso&&!destinoValido(j.fin))||decide&&(
     !destinoValido(j.fin)||!mapa.saltoLibre(j.inicio,j.fin)||
     !pasilloSubidaLibre(j.inicio,j.fin,personas))){
    id='quieta';cancelar();return
   }
   if(j.tiempo<0){id='quieta';return}
   const q=d.paso(j.tiempo)
   p.copy(q.pos);id=q.id
   datosSalto={ascenso:q.ascenso,aire:0,carga:0,golpe:0,fase:0}
   if(j.tiempo>=d.duracion){apoyo=actual.hasta;trayecto=null;terminar()}
   return
  }
  if(j.caida){
   const d=j.caida
   if(j.tiempo>-.285||Math.abs(diferencia(gato.rotation.y,rumbo))<.13)j.tiempo+=dt
   if(j.tiempo<0){
    vel=0;id='quieta'
    if(!destinoValido(j.fin))cancelar()
    return
   }
   // Última comprobación antes de sacar las manos. Todavía puede frenar.
   if(j.tiempo>=d.acercar&&j.tiempo-dt<d.acercar&&
     !mapa.bajadaLibre(objects.get(apoyo.id),j.inicio,j.fin,visitas())){
    vel=0;id='quieta';cancelar();return
   }
   const q=d.paso(j.tiempo)
   if(j.tiempo>=d.suelta)apoyo=null
   p.copy(q.pos);vel=q.vel;id=q.id
   datosSalto={descenso:q.descenso,canto:q.canto,aire:0,carga:0,golpe:0,fase:0}
   if(j.tiempo>=d.duracion){apoyo=trayecto=null;vel=0;terminar()}
   return
  }
  if(j.tiempo>-.38||Math.abs(diferencia(gato.rotation.y,rumbo))<.19)j.tiempo+=dt
  const f=clamp(j.tiempo/j.duracion),rec=j.tiempo-j.duracion
  const carga=clamp((j.tiempo+.36)/.21)*clamp(-j.tiempo/.15)
  if(j.tiempo<0&&!destinoValido(j.fin)){cancelar();return}
  if(j.tiempo>=0&&j.tiempo-dt<0){
   actualizarMapa();personas=visitas()
   if(!destinoValido(j.fin)||!mapa.saltoLibre(apoyo||j.inicio,j.fin)||
     !pasilloSubidaLibre(j.inicio,j.fin,personas)){cancelar();return}
  }
  if(j.tiempo>=0){const pos=j.pos(j.tiempo);p.set(pos.x,pos.y,pos.z)}
  datosSalto={carga,recepcion:rec,altura:Math.max(0,j.inicio.y-j.fin.y),aire:clamp(f*8)*clamp((1-f)*9),fase:f,golpe:rec>0?Math.sin(Math.PI*clamp(rec/.26)):0}
  if(j.tiempo<0)id='preparar'
  if(rec>=0)id='recibir'
  if(rec>.31){apoyo=actual.hasta.id?actual.hasta:null;trayecto=null;terminar()}
  vel=0
 }
 function simular(dt){
  tiempo+=dt;acum+=dt;peticion=Math.max(0,peticion-dt)
  if(acum>.187){acum=0;mirarAlrededor()}
  if(ovillo.grupo.visible)ovillo.paso(dt,mapa,personas,cuenco)
  if(pendiente&&!trayecto){const o=pendiente;pendiente=null;orden(o)}
  if(!actual)siguiente()
  if(!actual){vel=0;datosSalto=null;id='quieta';rotacion=0;return}
  temporizador+=dt;id=actual.id;datosSalto=null
  rumbo=gato.rotation.y
  if(trayecto)volar(dt)
  else if(ruta.length)avanzar(dt)
  else{
   vel=0
   if(actual.observar&&planta){
    rumbo=angulo(p,planta)
    id=interes<.45&&temporizador%6<2.6?'oliendo':'curiosa'
   }else if(actual.rumbo!==undefined)rumbo=actual.rumbo
   else if(comiendo.has(id))rumbo=0
   else if(jugando)rumbo=angulo(p,ovillo.pos)
   else if(id==='caricia')rumbo=angulo(p,ctrl.player)
   else if(objetivo&&['atenta','pedir','maullar','curiosa','frotar','saludo'].includes(id))rumbo=angulo(p,objetivo)
   if(temporizador>=actual.duracion)terminar()
  }
  const dif=diferencia(gato.rotation.y,rumbo)
  const giro=clamp(dif*6.2,-4.25,4.25)
  rotacion+=(giro-rotacion)*(1-Math.exp(-dt*16))
  gato.rotation.y+=rotacion*dt
  mente.actualizar(dt,id,vel,jugando&&!trayecto,cerca)
 }
 function mostrarRaciones(){
  if(plato.comida.userData.tipo!==servido)plato.servir(servido)
  plato.comida.visible=estado.comida>0;plato.agua.visible=estado.agua>0
  plato.comida.position.y=.027+.009*estado.comida;plato.agua.position.y=.014+.006*estado.agua
 }
 // Repartir un cuadro largo entre los siguientes sin saltar directamente
 // a otra postura. Posición, contactos, pelota y esqueleto usan el mismo reloj.
 let pendienteTiempo=0
 function paso(delta){
  for(const o of [nido,fuenteDoble])if(o.parent)o.node.visible=grupo.visible&&!!o.node.children.length
  if(!grupo.visible||!delta)return
  sincronizar()
  vestir()
  if(ctrl.moving&&ruta.length)actualizarMapa()
  const disponible=Math.min(.25,delta+pendienteTiempo)
  delta=Math.min(disponible,Math.max(1/30,disponible*.5),delta*1.25)
  pendienteTiempo=disponible-delta
  const n=Math.max(1,Math.ceil(delta*60-1e-9))
  for(let i=0;i<n;i++){
   simular(delta/n)
   animar(delta/n)
  }
  mostrarRaciones()
 }
 function animar(delta){
  soporte.position.y=cama.visible&&ctrl.moving!==nido&&Math.abs(p.y-centro.y)<.15
   ?.089*clamp((.49-distancia(p,centro))/.19)*clamp(1-(p.y-centro.y-.002)/.15):0
  const foco=actual?.observar&&planta
  const q=(id==='vistazo'||id==='mimo')&&focoSiesta||foco||(jugando?ovillo.pos:objetivo),d=q?distancia(p,q):99
  const mirar=d<3.52&&!trayecto&&!comiendo.has(id)&&!aseando.has(id)&&!reposo.has(id)&&id!=='caricia'
  const yaw=mirar?diferencia(gato.rotation.y,angulo(p,q)):0
  const altura=foco?foco.y-p.y-.32:jugando?-.18:1.28-p.y
  const ctx={suelo:{x:p.x,z:p.z,rumbo:gato.rotation.y},salto:datosSalto,ascenso:datosSalto?.ascenso,descenso:datosSalto?.descenso,canto:datosSalto?.canto,vel,giro:rotacion,emocion:mente.emocion,
   recogerCola:!trayecto&&!apoyo&&!mapa.espacio(cercaDe(p,gato.rotation.y,-.415),.215),
   yaw:clamp(yaw,ruta.length?-.46:-1.06,ruta.length?.46:1.06),
   alto:mirar?Math.atan2(altura,d)*(ruta.length?.23:.69):0}
  const {cabeza,pecho,pies}=rig.paso(delta,id,ctx)
  contacto(pies)
  retrato.copy(cabeza).multiplyScalar(.01).applyAxisAngle(Y,gato.rotation.y).add(p);retrato.y+=soporte.position.y
  if(collar){
   collar.visible=dije.visible=true
   // La cinta sigue el eje del cuello. La medalla cuelga por gravedad.
   const dx=cabeza.x-pecho.x,dz=cabeza.z-pecho.z
   const angulo=Math.atan2(dz,cabeza.y-pecho.y)
   const erguida=clamp((.85-angulo)*2)
   const acostada=clamp((12-pecho.y)/3)
   collar.position.lerpVectors(pecho,cabeza,.34-.17*acostada)
   collar.position.z+=.12-.39*erguida-.47*clamp((angulo-1)*2)-1.27*acostada
   collar.position.y+=.46-.18*erguida-.51*acostada
   collar.rotation.set(clamp(angulo+.085-.13*erguida,.12,1.43+.31*acostada),0,-dx*.05*(1-acostada),'YXZ')
   collar.scale.set(.972,1,1.026-.095*acostada)
   dije.position.set(0,0,8.08-.75*acostada).applyQuaternion(collar.quaternion).add(collar.position)
   dije.rotation.x=-Math.acos(clamp((dije.position.y-.55)/5.24))
  }
  if(jugando&&id==='toque'&&temporizador>=.35&&temporizador-delta<.35)golpear(pies[0])
  const lejos=distancia(p,ctrl.player)
  if((id==='pedir'||id==='maullar')&&lejos<4.8){
   for(const inicio of [.59,2.81])if(temporizador>=inicio&&temporizador-delta<inicio)sonido('amiga')
  }
  mano.visible=(id==='caricia'||id==='mimo')&&lejos<1.28&&!ctrl.moving
  if(mano.visible){
   const s=clamp(temporizador/.47)*clamp((3.15-temporizador)/.45)
   mano.rotation.y=angulo(p,ctrl.player)
   const offset=.16*(1-s)+.053*Math.cos(temporizador*5)
   mano.position.set(cabeza.x*.01,.01*cabeza.y+.096+.22*(1-s),.01*cabeza.z+offset).applyAxisAngle(Y,gato.rotation.y).add(p)
  }
 }
 function despejar(o){
  if(!grupo.visible||!o)return false
  const afecta=k=>k&&(k===o||k.parent===o)
  if(afecta(trayecto?.fin.accesorio))return true
  if(o===nido&&!nido.parent&&p.y<.15&&distancia(p,centro)<.49){
   if(!trayecto&&actividad!=='despejar'){
    const salida=junto(centro,.76)
    if(salida){encadenar([pausa('despertar',1.15),ir(salida)]);actividad='despejar'}
    avisar('Espera a que Amiga salga de la cama.')
   }
   return true
  }
  if(afecta(apoyo?.accesorio)){if(!trayecto&&actividad!=='bajar')orden('bajar');return true}
  if(afecta(actual?.accesorio)||cola?.some(t=>afecta(t.accesorio))||afecta(fuenteDoble)&&comiendo.has(id)){
   if(trayecto)return true
   encadenar([pausa('escuchar')])
  }
  if(trayecto?.fin.id===o.id)return true
  if(apoyo?.id!==o.id)return false
  if(!trayecto&&actividad!=='bajar')orden('bajar')
  return true
 }
 // Usar el rectángulo orientado del mueble también mientras se arrastra.
 function ocupaMueble(b){
  if(!grupo.visible)return false
  if(touches(b,p.x,p.z,.34))return true
  if(!trayecto)return false
  const {inicio,fin}=trayecto
  const n=Math.ceil(distancia(inicio,fin)/.08)||1
  for(let i=0;i<=n;i++){
   if(touches(b,inicio.x+(fin.x-inicio.x)*i/n,inicio.z+(fin.z-inicio.z)*i/n,.34))return true
  }
  return false
 }
 function reservado(punto,radio){
  if(!grupo.visible)return false

  const ocupa=q=>Math.abs(punto.y-q.y)<.15&&distancia(punto,q)<radio+.36
  if(ocupa(p))return true
  if(!trayecto)return false
  const {inicio,fin}=trayecto
  if(ocupa(inicio)||ocupa(fin))return true
  if(punto.y>Math.max(inicio.y,fin.y)+.38)return false
  const dx=fin.x-inicio.x,dz=fin.z-inicio.z
  const t=clamp(((punto.x-inicio.x)*dx+(punto.z-inicio.z)*dz)/Math.max(.0001,dx*dx+dz*dz))
  return Math.hypot(punto.x-inicio.x-t*dx,punto.z-inicio.z-t*dz)<radio+.265
 }
 function prepararVista(cam,alto){
  if(grupo.visible||soporte.parent===scene)rig.actualizar(cam,alto)
 }
 return {grupo,gato,cama,prepararVista,actuar,recibir,retirar,retrato,alimento,despejar,reservado,ocupaMueble,paso,iniciar,llamar,servir,guardar,estado,excursion,encadenar,orden,ovillo,
  cerrar(){guardar();clave=null;retirar();grupo.visible=false},
  get id(){return id},get animo(){return mente.nombre},get emocion(){return mente.emocion},
  get actividad(){return actividad},get mapa(){return mapa},get plato(){return cuenco},get apoyo(){return apoyo},get mirando(){return (id==='vistazo'||id==='mimo')&&focoSiesta||actual?.observar&&planta||objetivo}}
}
