import {group,contact,pi} from '../art.js'
import {figura} from '../barrio/figura.js'
import {perfil} from '../personas/apariencia.js'
import {camion,calle,trasera,eje,piso} from './camion.js'
import {distancia,inicio,planificar,medidas} from './vereda.js'

const {sin,cos,atan2,min,max,abs}=Math
const curva=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
const entre=(a,b,t)=>a+(b-a)*t
const rumbo=(p,q)=>atan2(q.x-p.x,q.z-p.z)
const diferencia=(a,b)=>atan2(sin(b-a),cos(b-a))
const acceso={x:eje+1.83,z:trasera-.62},esquina={x:acceso.x,z:inicio.z},patio={x:eje,z:inicio.z}
const plataforma=calle+piso+.027

// Los dos pies pisan los mismos peldaños en ambos sentidos. El apoyo anterior
// no se mueve hasta que el pie que viene avanzando soporta el peso.
function escalera(t,subir,pose,p){
 const pasos=[[.73,piso],[1.06,piso],[1.31,.68],[1.54,.34],[1.83,0],[1.83,0]]
 const f=(subir?1-t:t)*5,i=min(4,Math.floor(f)),u=f-i
 const pies=[0,1].map(k=>{
  const quieto=i%2!==k
  const a=pasos[max(0,i-1)],b=pasos[i+1]
  return quieto?pasos[i]:[entre(a[0],b[0],curva(u)),entre(a[1],b[1],curva(u))+.123*sin(pi*u)]
 })
 const x=entre(.73,1.83,curva(f/5)),h=piso*(1-curva((f-1)/3.6))
 p.set(eje+x,calle+h,acceso.z)
 pose.pies=pies.map(([px,py])=>({y:py-h,z:(px-x)*(subir?-1:1)}))
}

export function crearViaje(ctx,grupo,paquetes,bases){
 const vehiculo=camion(grupo),nodo=group(grupo),p=nodo.position
 const ropa={...perfil({base:1,variante:2,peinado:3,gorro:1,aros:0,barba:1,piel:4}),tela:'#103b46',reparto:true}
 const npc=figura(1,{oficio:'operador',variante:2,apariencia:ropa,nombre:'Repartidor Q-Express'})
 nodo.add(npc.raiz);npc.raiz.castShadow=false
 const sombra=contact(nodo,0,.004,0,.87,.61,.62)
 const leer=ctx.juego.leer,player=ctx.ctrl.player
 let fase='',generador,tramo,t,tiempo=0,z,hojas,portilla,frenar,pose,mano,revision=0
 let ocupada=false,bloqueo='',espera=0,hablando=false
 function carga(){
  const e=leer()
  return e.reparto.carga.map(n=>e.envios.find(q=>q.numero===n))
 }
 function accion(accion,punto,sitios){
  const r=ctx.juego.accion('reparto',{accion,punto,sitios,numero:leer().reparto.carga[0]})
  if(!r.ok)ctx.avisar(r.mensaje)
  return r.ok
 }
 function* animar(dur,fn=()=>{}){yield {dur,fn}}
 function* girar(a){
  const base=nodo.rotation.y,d=diferencia(base,a)
  if(abs(d)>.012)yield* animar(.09+abs(d)*.151,u=>{nodo.rotation.y=base+d*curva(u)})
  nodo.rotation.y=a
 }
 function* andar(q,atras=false){
  const a={x:p.x,z:p.z},d=distancia(a,q)
  if(d<.002)return
  if(!atras)yield* girar(rumbo(a,q))
  const rapidez=atras?.93:mano?1.24:1.43
  yield {dur:d/rapidez+.12,camina:true,atras,revision,fn:u=>{
   // Velocidad constante entre las dos rampas de apoyo.
   const s=u<.12?u*u/.24:u>.88?.88-(1-u)**2/.24:u-.06
   p.x=entre(a.x,q.x,s/.88);p.z=entre(a.z,q.z,s/.88)
   p.y=calle*(1-curva((p.x+5.17)/.36))
  }}
 }
 function* porton(abrir){
  fase=abrir?'abrir':'cerrar'
  yield* girar(-pi/2)
  yield* animar(.42,u=>{p.z=acceso.z+.30*curva(u)})
  yield* animar(.67,u=>{
   pose.pulsar=sin(pi*u)**2
   if(u>.41)hojas=abrir?.04*curva((u-.41)/.59):1-.04*curva((u-.41)/.59)
  })
  pose.pulsar=0
  ctx.sonido('puerta')
  yield* animar(1.42,u=>{
   hojas=abrir?.04+.96*curva(u):.96*(1-curva(u))
   p.z=acceso.z+.30*(1-curva(u))
  })
 }
 function rodillos(lote,extra=0){
  let d=.078+extra
  for(const q of lote){
   const b=paquetes.get(q.numero)
   b.raiz.visible=d<5.20
   b.raiz.position.set(eje,plataforma,trasera+z-d-b.d/2)
   b.raiz.rotation.y=pi
   d+=b.d+.116
  }
 }
 function plan(lote,sitio,origen=inicio){
  return planificar(lote,bases(),sitio,player,origen)
 }
 function* descarga(){
  while(leer().reparto.carga.length){
   const lote=carga(),q=lote[0],b=paquetes.get(q.numero)
   fase='recoger'
   const parada={x:eje,z:trasera+.54-.078-b.d/2}
   yield* andar(parada);yield* girar(pi)
   const caja=pose.caja={...medidas(q),y:plataforma-calle,z:.54}
   yield* animar(.57,u=>{pose.agarre=curva(u)})
   mano=b
   b.sombra.visible=false
   const altura=.938-b.h*.48
   // Levantar, retroceder hasta librar el umbral y sólo entonces bajar
   // a la altura de marcha. La base no atraviesa el último rodillo.
   yield* animar(.94,u=>{
    caja.y=entre(plataforma-calle,altura,curva((u-.64)/.36))+.055*sin(pi*u)
    caja.z=.54-.115*curva(u)
    p.z=parada.z+.52*curva((u-.13)/.74)
   })
   fase='llevar'
   yield* andar(patio,true)
   yield* girar(pi/2)
   yield* animar(.48,u=>rodillos(lote.slice(1),(b.d+.116)*(1-curva(u))))
   yield* andar(inicio)
   let colocado=false,ruta
   while(!colocado){
    const r=leer().reparto
    const destino=r.destinos?.[0]
    // Una nueva indicación durante el trayecto sustituye al recorrido anterior.
    const id=revision
    const origen={x:p.x,z:p.z}
    const [sitio]=plan([q],destino,origen)
    if(!sitio){
     bloqueo='Necesito más espacio. Despeja la vereda o indícame otro lugar.'
     yield* animar(.55)
     continue
    }
    bloqueo=''
    ruta=sitio.ruta
    const vuelta=sitio.vuelta
    for(const paso of ruta){
     yield* andar(paso)
     if(id!==revision)break
    }
    if(id!==revision)continue
    const punto=sitio.p
    yield* girar(punto.a)
    if(id!==revision)continue
    fase='apoyar'
    yield* animar(1.02,u=>{
     const n=curva(u)
     pose.bajar=n;caja.z=.425+.115*curva(u*1.58);caja.y=altura*(1-n)
     b.sombra.visible=n>.68;b.sombra.position.y=-caja.y+.003
    })
    if(!accion('dejar',punto)){
     yield* animar(.8,u=>{pose.bajar=1-curva(u);caja.z=.54-.115*curva(u);caja.y=altura*curva(u)})
     fase='llevar';continue
    }
    mano=null;colocado=true
    b.raiz.position.set(punto.x,0,punto.z);b.raiz.rotation.y=punto.a
    b.sombra.position.y=.003;ctx.sonido('hoja')
    yield* animar(.33,u=>{pose.agarre=1-curva(u)})
    pose.caja=null
    yield* animar(.81,u=>{pose.bajar=1-curva(u)})
    fase='volver'
    // Volver por una ruta que ya considera el volumen de la nueva caja.
    for(const v of vuelta)yield* andar(v)
    if(distancia(p,inicio)>.01)yield* andar(inicio)
   }
   yield* andar(patio)
  }
 }
 function* secuencia(reanudar){
  const lote=carga()
  if(!reanudar){
   fase='llegar'
   ctx.avisar('Q-Express · Llega el camión. Puedes hablar con el repartidor en la vereda.')
   yield* animar(6.4,u=>{
    z=32*(1-u)**2*(1+.43*u);frenar=u>.55
    rodillos(lote)
   })
   z=0;fase='bajar';nodo.visible=true
   ctx.sonido('puerta')
   yield* animar(.82,u=>{portilla=curva(u)})
   yield* animar(1.88,u=>escalera(u,false,pose,p))
   pose.pies=null
   yield* girar(-pi/2)
   yield* animar(.72,u=>{portilla=1-curva(u)})
   yield* porton(true)
   fase='acercarse'
   yield* andar(esquina);yield* andar(patio)
  }
  yield* descarga()
  fase='regresar'
  yield* andar(esquina);yield* andar(acceso)
  yield* porton(false)
  fase='subir'
  yield* animar(.74,u=>{portilla=curva(u)})
  yield* animar(1.88,u=>escalera(u,true,pose,p))
  pose.pies=null
  yield* animar(.82,u=>{portilla=1-curva(u)})
  nodo.visible=false;ctx.sonido('puerta')
  fase='partir';frenar=false
  yield* animar(6.3,u=>{z=-32*u*u*(1+.4*(1-u))})
  while(!accion('cerrar'))yield* animar(1)
  ocultar()
 }
 function ocultar(){
  vehiculo.raiz.visible=nodo.visible=false
  fase=bloqueo='';hablando=false;mano=null
 }
 function iniciar(reanudar){
  z=reanudar?0:32;hojas=reanudar?1:0;frenar=reanudar;portilla=0
  vehiculo.raiz.visible=true;nodo.visible=!!reanudar
  pose={bajar:0,agarre:0}
  p.set(reanudar?patio.x:eje+.73,reanudar?calle:calle+piso,reanudar?patio.z:acceso.z)
  nodo.rotation.y=reanudar?pi:pi/2
  rodillos(carga());espera=0
  generador=secuencia(reanudar)
  tramo=generador.next().value;t=0
  paso(0)
 }
 function paso(dt){
  if(!fase)return
  tiempo+=dt
  const antes={x:p.x,z:p.z},y=p.y
  ocupada=false
  if(!hablando){
   let restante=min(.2,dt)
   while(tramo&&restante>0){
    if(tramo.camina&&tramo.revision!==revision&&fase==='llevar'&&p.x>=inicio.x){
     tramo=generador.next().value;t=0;continue
    }
    const paso=min(restante,tramo.dur-t),u=(t+paso)/tramo.dur
    tramo.fn(u)
    if(tramo.camina&&p.x> -5.4){
     const d=distancia(p,player)
     const frontal=mano&&distancia(player,{x:p.x+sin(nodo.rotation.y)*.42,z:p.z+cos(nodo.rotation.y)*.42})<.71
     const cruce=ctx.barrio.transeuntes.some(v=>{
      const actual=distancia(p,v)
      return actual<(mano?1.04:.75)&&actual<distancia(antes,v)
     })
     if(cruce||(d<.72||frontal)&&d<distancia(antes,player)){
      p.set(antes.x,y,antes.z);ocupada=true;break
     }
    }
    t+=paso;restante-=paso
    if(t>=tramo.dur-1e-7){tramo=generador.next().value;t=0}
   }
  }
  espera=ocupada?espera+dt:0
  vehiculo.mover(z,hojas,portilla,frenar)
  if(!nodo.visible)return
  const a=nodo.rotation.y
  const giro=diferencia(a,rumbo(p,player))
  const mirada=hablando?max(-.75,min(.75,giro)):0
  pose.retrocede=tramo?.atras||fase==='recoger'&&!!mano
  pose.habla=hablando?1:0
  const marcha=distancia(antes,p)
  if(mano){
   const c=pose.caja
   const va=fase==='llevar'
   if(va)c.y=.938-mano.h*.48+min(1,marcha/max(.001,dt))*.009*sin(12*tiempo)
   mano.raiz.position.set(p.x+sin(a)*c.z,p.y+c.y,p.z+cos(a)*c.z)
   mano.raiz.rotation.y=a
  }
  sombra.visible=!pose.pies
  npc.animar(dt,tiempo,marcha,mirada,-1,pose.agarre,pose)
  nodo.updateWorldMatrix(true,true)
 }
 function puedeHablar(){
  return nodo.visible&&['abrir','acercarse','recoger','llevar','volver'].includes(fase)&&
   leer().reparto.carga.length&&player.x<0&&distancia(player,p)<3.48
 }
 function elegir(punto){
  const lote=carga()
  if(!punto||!lote.length)return
  const origen=fase==='llevar'&&p.x>=inicio.x?{x:p.x,z:p.z}:inicio
  const sitios=plan(lote,punto,origen)
  return sitios.length===lote.length?sitios:undefined
 }
 ocultar()
 return {iniciar,paso,ocultar,elegir,puedeHablar,nodo,
  hablar(valor){hablando=valor},
  indicar(sitios){
   if(!accion('destino',null,sitios))return false
   revision++;bloqueo='';return true
  },
  get fase(){return fase},get mano(){return mano},get aviso(){return bloqueo||(espera>.6?'Déjame un poco de espacio para pasar.':'')}}
}
