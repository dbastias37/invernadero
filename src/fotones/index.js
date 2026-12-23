import {reflejos} from './reflejos.js'
import {crearDestellos} from './destellos.js'
import {crearAjuste} from './ajuste.js'
import {programa,lectura as estadoLuz} from './programas.js'
import {anclar} from '../expansion/huella.js'
import {mostrarSintomas} from './hojas.js'
import {T,group} from '../art.js'
import {niveles,pares} from '../cultivo/luz.js'
import {apto,sector} from '../huerto/medio.js'
import {puntos,prevision,horas,clp} from './motor.js'
import {taller,luminaria,balizas,enMano,nombres,pesos} from './equipo.js'

const red=n=>Math.round(n*1000)/1000
const hora=n=>String(n).padStart(2,'0')+':00'
const nivel=Object.keys(niveles)
const uso='luz-'
const limite=(x,a,b)=>Math.min(b,Math.max(a,x))
const orden=lista=>[...new Set(lista)].sort((a,b)=>a-b)
const posicion=({o,x,y,z})=>o.node.localToWorld(new T.Vector3(x,y,z))
const sitio=esp=>({pt:posicion(esp),r:esp.r})
const coste=l=>pesos(clp(l))+'/día'
function pareja(espacios,k){
 const actual=espacios.get(k)
 const resto=[...espacios].filter(([,a])=>a.o===actual.o)
 const xs=orden(resto.map(([,a])=>a.x)),zs=orden(resto.map(([,a])=>a.z))
 const grupo=pares(xs.length,zs.length).find(g=>g.some(([x,z])=>xs[x]===actual.x&&zs[z]===actual.z))
 return grupo.map(([x,z])=>resto.find(([,a])=>xs[x]===a.x&&zs[z]===a.z)[0])
}
function dato(obj,prop){
 for(let o=obj;o;o=o.parent)if(o.userData[prop])return o.userData[prop]
}
function sobre({hit,o},ctx){
 if(!hit||!o||hit.distance>ctx.ray.far||!o.node.visible)return
 const p=o.node.worldToLocal(hit.point.clone())
 const {espacios}=ctx.vivero.lugares
 let clave,dist=Infinity
 for(const [k,a] of espacios){
  if(a.o!==o)continue
  const g=ctx.vivero.mundo.vistos.get(k)?.g
  if(g)for(let u=hit.object;u;u=u.parent)if(u===g)return k
  const d=(a.x-p.x)**2+(a.z-p.z)**2
  if(d<dist){clave=k;dist=d}
 }
 return clave
}
export function crearFotones(ctx){
 const root=group(ctx.scene),mostrador=taller(root),marcas=balizas(root)
 const {espacios}=ctx.vivero.lugares
 const mostrar=anclar(ctx,mostrador.g,16.3,.68,1.64,.62)
 const difusa=reflejos(ctx.vivero.mundo.vistos)
 const mano={},activas=new Map(),libres=[]
 const destellos=crearDestellos(ctx,root),fuentes=[]
 const ventana=crearAjuste(ctx,guardar,desmontar)
 const ranuras=[null,null]
 let ultimoAviso=-Infinity
 function desmontar(id){
  delete d.lamparas[id];guardar();ctx.sonido('elegir')
  ctx.avisar('Luz desmontada · Disponible en el estuche')
 }
 const s=()=>ctx.juego.leer().vivero
 const focos=[0,1].map(()=>{
  const luz=new T.SpotLight(0xfff2b2,0,3,.49,.7,2)
  root.add(luz,luz.target)
  return luz
 })
 let avisos=false,d,reloj=0,arrastre=0,hecho=false,objetivos=[],lectura=null
 root.visible=false
 function capturar(k){
  const a=espacios.get(k)
  if(!a||!a.o.node.visible||ctx.ctrl.moving===a.o)return
  const {x,y,z}=posicion(a),m=a.o.parent
  const superior=m?.shelves?.[a.o.level+1]
  d.mapa[k]={x:red(x),y:red(y),z:red(z),techo:superior&&!superior.borde ? .54 : 1}
 }
 function colocar(){
  fuentes.length=0
  objetivos=[]
  for(const [id,modelo] of activas){
   if(d.lamparas[id])continue
   modelo.g.visible=false;libres.push(modelo);activas.delete(id)
  }
  for(const [id,l] of Object.entries(d.lamparas)){
   const a=d.mapa[l.celdas[0]],b=d.mapa[l.celdas[1]]||a
   if(!a){const previa=activas.get(id);if(previa)previa.g.visible=false;continue}
   let m=activas.get(id)
   if(!m){
    const i=libres.findIndex(x=>x.tipo===l.equipo)
    m=i>=0?libres.splice(i,1)[0]:luminaria(root,l.equipo)
    m.tipo=l.equipo;m.g.userData.puesto=id;m.activa=false
    activas.set(id,m)
   }
   const p=m.g.position
   p.set((a.x+b.x)/2,a.y+l.altura,(a.z+b.z)/2)
   m.g.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x)
   const t=3+Math.min(p.z,9.6-p.z)*.375
   const ciclo=programa(l,s().plantas),info=estadoLuz(ciclo,ctx.clock.hour)
   const soporte=espacios.get(l.celdas[0])
   const visible=soporte?.o.node.visible===true&&ctx.ctrl.moving!==soporte.o
   const fuerza=info.on?niveles[l.nivel]:0
   info.radio=soporte?.o.pot?soporte.r/.816:.15
   m.estado(l.altura,Math.max(.05,t-p.y),fuerza,visible,ciclo,info)
   const dist=p.distanceToSquared(ventana.vista?.position||ctx.camera.position)
   if(m.activa&&!info.on&&visible&&dist<36&&l.nivel!=='apagada'&&performance.now()-ultimoAviso>1200){
    ctx.sonido('finLuz');ultimoAviso=performance.now()
   }
   m.activa=info.on
   if(!visible)continue
   if(dist<20)objetivos.push(...m.objetivos)
   if(fuerza&&dist<100)fuentes.push({id,p,l,fuerza,tono:info.tono,dist,giro:m.g.rotation.y})
  }
  // Mantener las asignaciones al cruzar dos luminarias casi equidistantes.
  for(const f of fuentes)f.peso=f.dist*(ranuras.includes(f.id)?.82:1)
  fuentes.sort((a,b)=>a.peso-b.peso)
  difusa(fuentes)
 }
 function iluminar(dt){
  const actualizar=1-Math.exp(-dt*12)
  focos.forEach((luz,i)=>{
   let fuente=fuentes.find(f=>f.id===ranuras[i])
   if(!fuente||fuentes.indexOf(fuente)>=focos.length){
    if(fuente&&luz.intensity>.025){luz.intensity*=1-actualizar;return}
    fuente=fuentes.slice(0,focos.length).find(f=>!ranuras.includes(f.id))
    ranuras[i]=fuente?.id
    luz.intensity=0
   }
   if(!fuente)return
   const {p,l,fuerza,tono,dist}=fuente,clip=l.equipo==='pinza'
   luz.color.setHex(tono)
   luz.position.copy(p);luz.position.y-=clip?.039:.086
   luz.target.position.set(p.x,p.y-l.altura,p.z)
   luz.distance=l.altura*1.55+.23
   luz.angle=Math.atan((clip?.23:.57)/Math.max(.1,l.altura-.14))
   luz.penumbra=.72
   const destino=fuerza*(clip?.43:l.equipo==='panel'?3.36:2.58)*(1-T.MathUtils.smoothstep(dist,54,100))
   luz.intensity+=(destino-luz.intensity)*actualizar
  })
 }
 function refrescar(){
  const plantas=s().plantas
  avisos=false
  for(const [k,p] of Object.entries(plantas)){
   const raiz=ctx.vivero.mundo.vistos.get(k)?.g?.children[1]
   mostrarSintomas(raiz,p.sintomaLuz)
   if(p.avisoLuz)avisos=true
  }
  const ks=new Set([...Object.keys(plantas),...Object.values(d.lamparas).flatMap(l=>l.celdas)])
  for(const k of ks)capturar(k)
  for(const k of Object.keys(d.mapa))if(!ks.has(k))delete d.mapa[k]
  colocar()
 }
 function iniciar(){
  d=ctx.datos.fotones??={lamparas:{},mapa:{},serie:0}
  d.lamparas??={};d.mapa??={};d.serie??=0
  // El banco antiguo incluía cuatro salidas. Cada una pasa a ser independiente.
  if((d.version??1)<2){
   if(ctx.datos.compras?.['foco.hps'])ctx.datos.compras['foco.hps']*=4
   d.version=2
  }
  root.visible=true;marcas.g.visible=false
  existencias();refrescar();root.updateMatrixWorld(true)
 }
 function salir(){
  ventana.cerrar();destellos.limpiar();fuentes.length=0;difusa(fuentes);ranuras.fill(null)
  for(const luz of focos)luz.intensity=0
  mostrar(false);d=null;root.visible=false;lectura=null;reloj=0
  for(const m of activas.values()){m.g.visible=false;libres.push(m)}
  activas.clear()
 }
 function paso(dt){
  if(!d)return
  existencias();reloj-=dt
  if(reloj<=0){reloj=.25;refrescar();lectura=null;ventana.actualizar()}
  iluminar(dt);destellos.actualizar(fuentes,dt)
 }
 function guardar(){
  refrescar();lectura=null;ctx.guardar()
 }
 function actual(rayo=ctx.ray,bajoDedo){
  if(!objetivos.length||ctx.ctrl.moving||ctx.util)return
  const hit=rayo.intersectObjects(objetivos,true)[0]
  if(!hit)return
  const idLuz=dato(hit.object,'puesto'),objeto=bajoDedo||ctx.hit()
  if(!d.lamparas[idLuz])return
  if(objeto?.hit?.distance<hit.distance-.015&&!(d.lamparas[idLuz]?.equipo==='pinza'&&objeto.o===espacios.get(d.lamparas[idLuz].celdas[0])?.o))return
  const id=idLuz
  return {id,l:d.lamparas[id],mando:dato(hit.object,'mando')}
 }
 function disponibles(t){
  let n=ctx.datos.compras?.['foco.'+t]||0
  for(const l of Object.values(d.lamparas))if(l.equipo===t)n--
  return Math.max(0,n)
 }
 function existencias(){
  let instalado=false
  for(const equipo of mostrador.equipos){
   const t=equipo.userData.equipo
   if(ctx.datos.compras?.['foco.'+t])instalado=true
   equipo.visible=disponibles(t)>0&&ctx.util!==uso+t
  }
  mostrar(instalado)
 }
 function elegir(t){
  const cantidad=disponibles(t)
  const texto=t==='fotometro'?'Medir exposición':cantidad+' en el estuche'
  return {id:uso+t,prioridad:85,texto:'E · '+nombres[t]+' · '+texto,usar(){
   if(!cantidad)return ctx.avisar(texto)
   const m=mano[t]??=enMano(t)
   ctx.equipar(uso+t,m.g);lectura=null;ctx.sonido('elegir')
  }}
 }
 function medir(k){
  const pintor=mano.fotometro.pintar
  if(!k){
   const e=s().energia
   pintor(['FOTÓMETRO','—','Apunta a la tierra','Consumo total',(e?.kWh||0).toFixed(2)+' kWh',pesos(Math.round(e?.costoCLP||0))])
   return {id:'luz-base',prioridad:61,texto:'Apunta a una planta o a su lugar · Q Devolver'}
  }
  const a=espacios.get(k)
  marcas.mostrar([sitio(a)])
  if(lectura?.k!==k){
   const total=puntos(s(),ctx.datos),p=s().plantas[k],pt=posicion(a)
   const q=total.find(q=>q.k===k)||{x:pt.x,y:pt.y,z:pt.z,k,r:a.r,techo:1}
   const r=prevision(q,p,ctx.datos,total,ctx.clock.hour,ctx.clock.clima?.sol,s().plantas)
   const objetivo=p?'Meta '+r.b.toFixed(0)+'–'+r.c.toFixed(0):'Sin plantar'
   const l=Object.values(d.lamparas).find(l=>l.celdas.includes(k))
   const texto='DLI previsto · Sol '+r.natural.toFixed(1)+' + apoyo '+r.extra.toFixed(1)+' · '+r.oscuridad.toFixed(1)+' h de noche'+(p?' · '+r.accion:'')+(l?' · '+coste(programa(l,s().plantas)):'')
   pintor(['PPFD · µmol/m²/s',String(Math.round(r.ppfd)),'DLI 24 h    '+(p?.dli?.toFixed(1)??'—'),
    'Proy.   '+r.total.toFixed(1),objetivo,'Pico    '+Math.round(r.pico)])
   lectura={k,texto}
  }
  return {id:uso+k,prioridad:87,texto:lectura.texto}
 }
 function soltar(){arrastre=0;hecho=false}
 function instalar(k,t){
  const plano={id:'montar-'+k,prioridad:86}
  const pinza=t==='pinza'
  if(pinza&&!espacios.get(k)?.o.pot)return {...plano,texto:'Apunta al borde de una maceta · Q Devolver'}
  if(!pinza&&(!k||!sector(k)))return {...plano,texto:'Apunta al sector de un bancal · Q Devolver'}
  if(!pinza&&(!s().medio||!apto(s().medio,k)))return {...plano,texto:'Termina de armar el bancal para anclar la luz'}
  const celdas=pinza?[k]:pareja(espacios,k),grupo=celdas.map(i=>sitio(espacios.get(i)))
  marcas.mostrar(grupo)
  if(!pinza&&grupo.some(q=>q.pt.x<8.4))return {...plano,texto:'Los cables se anclan al techo del invernadero'}
  const instaladas=Object.values(d.lamparas)
  if(instaladas.some(l=>l.celdas.some(i=>celdas.includes(i))))return {...plano,texto:'Ya hay luz · Q y apunta a la polea para desmontar'}
  if(!disponibles(t))return {...plano,texto:'Sin existencias · Pide otra lámpara en Casa&Jardín.'}
  return {...plano,fijar:true,texto:'Arrastra ↓ para anclar · '+nombres[t]+(pinza?' · Una maceta':celdas.length===1?' · Media pareja':''),
   movimiento:'abajo',progreso:arrastre/88,soltar,gesto:({dy})=>{
    if(hecho)return
    arrastre=limite(arrastre+dy,0,88)
    if(arrastre<88)return
    hecho=true
    if(!disponibles(t)||Object.values(d.lamparas).some(l=>l.celdas.some(i=>celdas.includes(i))))return
    d.lamparas['F'+(++d.serie)]={nivel:'normal',inicio:8,fin:16,equipo:t,celdas,altura:pinza?.44:.9}
    guardar();ctx.equipar(null);ctx.sonido('elegir')
    ctx.avisar('Instalada · Clic o E para programar · Rueda para ajustar')
   }}
 }
 function ajustar(l,cambios){
  if(l.equipo==='panel'&&l.plan&&'fin' in cambios){
   const fase=programa(l,s().plantas).guia?.fase??2
   l.plan[fase]={inicio:cambios.inicio??l.inicio,horas:horas({...l,...cambios})}
  }
  Object.assign(l,cambios)
  guardar();ctx.sonido('elegir')
 }
 function rueda(dy){
  if(!d||!dy)return false
  const f=actual()
  if(!f)return false
  const {mando,l}=f,dir=-Math.sign(dy)
  const q=programa(l,s().plantas),pinza=l.equipo==='pinza'
  if(mando==='reloj')ajustar(l,{inicio:(q.inicio+24+dir)%24,fin:(q.fin+24+dir)%24})
  else if(mando==='polea')ajustar(l,{altura:limite(red(l.altura+dir*.05),pinza?.24:.55,pinza?.78:1.6)})
  else ajustar(l,{nivel:nivel[limite(nivel.indexOf(l.nivel)+dir,0,nivel.length-1)]})
  return true
 }
 function control({mando,id,l}){
  const ficha={id:uso+id+mando,prioridad:89,fijar:true,soltar,abrirLuz:true,usar:()=>ventana.abrir(id,l,activas.get(id))}
  if(mando==='polea')return {...ficha,texto:'Rueda · Altura '+Math.round(l.altura*100)+' cm · Arrastra ↑ para desmontar',
   movimiento:'arriba',progreso:arrastre/96,gesto:({dy})=>{
    if(hecho)return
    arrastre=limite(arrastre-dy,0,96)
    if(arrastre<96)return
    hecho=true;desmontar(id)
   }}
  const q=programa(l,s().plantas),tramo=hora(q.inicio)+'–'+hora(q.fin)
  if(mando==='reloj')return {...ficha,movimiento:'lateral',texto:'E · Reloj · Rueda inicio '+tramo+' · Arrastra ↔ duración '+horas(q)+' h',
   gesto:({dx})=>{
    arrastre+=dx
    const n=Math.trunc(arrastre/19)
    if(n){
     arrastre-=n*19
     const actual=programa(l,s().plantas)
     ajustar(l,{inicio:actual.inicio,fin:(actual.inicio+limite(horas(actual)+n,1,24))%24})
    }
   }}
  return {...ficha,texto:'E · '+nombres[l.equipo]+' · '+(q.mezcla?'Ciclos distintos · ':'')+tramo+' · '+coste(q)+' · Rueda potencia'}
 }
 function foco(){
  marcas.g.visible=false
  if(!d||ctx.ctrl.moving)return
  if(ctx.util){
   if(!ctx.util.startsWith(uso))return
   const k=sobre(ctx.hit(),ctx),t=ctx.util.slice(uso.length)
   if(t==='fotometro')return medir(k)
   return instalar(k,t)
  }
  const f=actual()
  if(f)return control(f)
  if(avisos&&ctx.hit()?.o){
   const k=sobre(ctx.hit(),ctx),p=s().plantas[k]
   if(p?.avisoLuz&&!p.plaga&&p.edad<5&&!p.cuarentena){
    const signo=p.sintomaLuz>.6?'Manchas secas':p.sintomaLuz>.2?'Hojas pálidas':
     p.sintomaLuz<-.2?'Tallo estirado':'Luz'
    return {id:'aviso-luz-'+k,prioridad:43,texto:signo+' · '+p.avisoLuz+' · Agua '+Math.round(p.agua)+' %'}
   }
  }
  if(!mostrador.g.visible||mostrador.g.position.distanceTo(ctx.camera.position)>4.6)return
  const hit=ctx.ray.intersectObjects(mostrador.equipos.filter(o=>o.visible),true)[0]
  if(hit&&!(ctx.hit()?.hit?.distance<hit.distance-.02))return elegir(dato(hit.object,'equipo'))
 }
 function objetivo(){
  if(ctx.util===uso+'fotometro')return 'La dosis diaria de luz se mide en mol/m². DLI 24 h muestra lo que recibió la planta.'
  if(ctx.util===uso+'pinza')return 'Fija la pinza a una maceta con un arrastre hacia abajo.'
  if(ctx.util?.startsWith(uso))return 'Elige dos sectores vecinos y tira del cable hacia abajo.'
 }
 const implementos=()=>Object.entries(nombres).filter(([k])=>disponibles(k)>0)
  .map(([k,n])=>[uso+k,n,k==='fotometro'?'sonda':'foco',()=>elegir(k).usar(),
   ''])
 function focoTactil(rayo,h){
  const f=d&&actual(rayo,h)
  if(f)return control(f)
 }
 return {implementos,iniciar,salir,paso,foco,focoTactil,objetivo,rueda,fuentes,get vista(){return ventana.vista},
  aislar(){
   const seleccion=ventana.detalle
   if(!seleccion)return
   const ocultas=[]
   for(const m of activas.values())if(m!==seleccion&&m.g.visible){m.g.visible=false;ocultas.push(m)}
   return ()=>{for(const m of ocultas)m.g.visible=true}
  }}
}
