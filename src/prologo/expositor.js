import {maquina} from '../cafe/modelos.js'
import {muestraBonsai} from '../bonsai/modelos.js'
import {muestra} from '../jardineras/muestra.js'
import {insumos} from '../huerto/insumos.js'
import {sacoFlexible} from '../sacos.js'
import {conjunto} from '../aereas/modelos.js'
import {muestraFeria} from '../feria/modelos.js'
// El visor del banco botánico renderiza en una textura del notebook. El mundo
// conserva su cámara. La segunda toma se prepara con la malla en uso.
import {Group,Vector3} from 'three'
import {visor,arte,uso,real} from '../estudio/visor.js'
import {porSku,perfil} from '../estudio/manifiesto.js'
import {limpiar,limitesVisibles} from '../estudio/malla.js'
import {grupo,caja,cil,bola,recipiente,soldar} from '../estudio/taller.js'
import {tejido,envase} from '../vivero/escena.js'
import {firmaPoda} from '../poda/estado.js'
import {ramifica} from '../aereas/ramas.js'
import {follaje} from '../aereas/follaje.js'
import {porClave} from '../vivero/catalogo.js'
import {porId} from '../bancales/catalogo.js'
import {modeloEquipo} from '../expansion/modelos.js'
import {compostera} from '../obras/modelosCompost.js'
import {equipoCompost} from '../obras/compostaje.js'
import {decoracion} from '../obras/modelos.js'

const modelos={meson:'mueble.meson',bandeja:'bandeja.12',discos:'pellet.12u',tierra:'sustrato.almacigo.10000ml',kit:'kit.cajon.2x3',
 cuadro:'decoracion.cuadro',adorno:'decoracion.estatuilla',lavable:'mueble.lavable',balanza:'balanza',collar:'obra.collar',
 compostera:'compostera'}
const catalogoMaceta=q=>porId.get(q.id.replace(/^maceta\./,''))
export function skuModelo(q){
 const mac=catalogoMaceta(q)
 if(mac)return 'macetero.'+mac.tipo+'.'+(mac.ml||[1000,3000,6000][mac.v])+'ml'
 if(q.clave)return 'sobre'
 return q.modelo||modelos[q.id]||q.id
}
export function medidas(q){
 if(q.id==='cafetera')return '24 × 27 × 40 cm · 30 s'
 if(q.id==='salud.goteo')return '68 × 74 cm · 5 m de alcance'
 if(q.id==='salud.presion')return '129 × 76 cm · 9 m de alcance'
 if(q.id==='salud.cortina')return '72 × 57 cm · Rieles de techo'
 if(q.id.startsWith('cosechera.'))return '77 × 59 × 18 cm · 12 unidades'
 if(q.id==='feria.baldes')return '129 × 104 × 158 cm · 4 baldes'
 if(q.id==='feria.inclinado')return '95 × 133 × 158 cm · 2 niveles'
 const m=catalogoMaceta(q)
 if(m)return (m.ml?m.ml/1000+' L · ':'')+'Ø '+real(m.w)+' · alto '+real(m.h)
 const o=porSku.get(skuModelo(q))
 if(o&&o.familia!=='Expansión')return o.medidas.map(real).join(' × ')
 return ''
}
const paletas={
 verdes:['#f4edcd','#b7ccac',0xbbc9b6,0xaa774e],
 arcilla:['#faebd9','#e2b9a1',0x9ab9aa,0xb27d56],
 gris:['#e5ebe3','#8caaa9',0xced2b2,0x986647],
 madera:['#f8efdc','#bfcfc7',0x93ac97,0xbb906d],
 agua:['#e7f3ed','#9abec9',0x9aaca9,0xcaa580],
 oscuro:['#53656e','#123643',0x6f858e,0x805844]
}
function fondo(q){
 const sku=skuModelo(q)
 if(q.clave)return q.variante?'verdes':'agua'
 if(/^(luz|foco|techo)/.test(sku)||q.categoria==='Iluminación')return 'oscuro'
 if(/pliegue|trenza|surco|cacao|balanza|lavable/.test(sku))return 'gris'
 if(/mejora.riego|sanidad|goteo|abono|salud|sustrato/.test(sku))return 'agua'
 if(/(obra|kit|cuadro|greda|meson)/.test(sku))return 'madera'
 if(/basalto|patio|bandeja|pellet/.test(sku))return 'arcilla'
 return 'verdes'
}
function componer(maceta,g,p){
 const e=porClave.get(p.clave)
 const {h,interior}=perfil(maceta.tipo,maceta.ml)
 if(maceta.tipo==='trenza'){
  const ref=porSku.get('macetero.greda.'+({1000:350,3000:1000,6000:3000}[maceta.ml])+'ml')
  recipiente(grupo(g,0,h-perfil(ref.tipo,ref.ml).h),ref,{lleno:true,lod:1})
 }
 const planta=ramifica(p)?follaje(p,interior).g:tejido(e,{ejemplar:p.id!=null?p:null,modo:'ciclo',pose:p.edad,variante:p.variante,semillaVisual:p.semillaVisual,estres:p.agua<e.humedad[0]?.5:0,organos:[],sintomas:[],lod:1},true)
 const lim=limitesVisibles(planta).getSize(new Vector3())
 planta.scale.setScalar(Math.min(1,interior*3.8/Math.max(.001,lim.x,lim.z),h*3/Math.max(.001,lim.y)))
 planta.position.y=h-.009+(maceta.tipo==='basalto'?.005:0)
 g.add(planta)
}
function plantaEnMaceta(g,clave,variante=0){
 const p={clave,variante,edad:clave==='O101'?6.55:6.95,agua:70,semillaVisual:683}
 const o=porSku.get('macetero.'+(clave.startsWith('X')?'pliegue.1500ml':'greda.1000ml'))
 recipiente(g,o,{lleno:true,lod:1})
 componer(o,g,p)
}
async function modelo(q,usoReal,prueba){
 if(q.categoria==='Bonsáis')return muestraBonsai(q)
 if(q.categoria==='Jardineras')return muestra(q,usoReal)
 if(q.categoria==='Aéreas')return conjunto(q,usoReal).g
 const sku=skuModelo(q),o=porSku.get(sku)
 const g=new Group(),equipo=/^(salud|foco)\./.test(q.id)&&modeloEquipo(q.id)
 if(q.id==='cafetera'){
  maquina(g).actualizar(usoReal?1:.68,0)
 }else if(Object.hasOwn(insumos,q.id)||q.id==='tierra'){
  sacoFlexible(g,{...(insumos[q.id]||{ancho:.36,alto:.34,fondo:.18}),abertura:+!!usoReal})
 }else if(q.clave){
  const e=porClave.get(q.clave),v=q.variante||0
  if(usoReal)plantaEnMaceta(g,e.clave,v)
  else await envase(g,e,v)
 }else if(/^(feria|cosechera)\./.test(sku)){
  g.add(muestraFeria(sku,usoReal))
 }else if(equipo){
  g.add(equipo)
 }else if(equipoCompost(sku)){
  const pieza=compostera(g,equipoCompost(sku).nivel)
  if(usoReal)pieza.actualizar(1,0,0,0,1)
 }else if(q.id==='cuadro'||q.id==='adorno'){
  g.add(decoracion(q.id))
 }else if(q.id==='collar'&&usoReal){
  g.add((await arte.instanciar({sku,contexto:'estudio',lod:1,lleno:false})).raiz)
  caja(g,0x64412c,0,.065,0,.325,.13,.325)
  const papa=tejido(porClave.get('F019'),{modo:'ciclo',pose:5,variante:0,semillaVisual:7481,estres:0,organos:[],sintomas:[],lod:1},true)
  papa.position.y=.128;papa.scale.setScalar(.65);g.add(papa)
 }else if(o){
  const f={sku:o.sku,contexto:'estudio',lod:1,semillaVisual:7429,llenado01:1,lleno:!!prueba}
  const a=usoReal?await uso(f):await arte.instanciar(f)
  g.add(a.raiz)
  if(prueba&&!usoReal&&o.familia==='Maceteros')componer(o,g,prueba)
 }else throw Error('Falta la referencia de estudio de '+q.id)
 if(usoReal&&sku==='macetero.cacao.9u'){
  for(const i of [0,2,4,6,8]){
   const mac=porSku.get('macetero.cacao.1000ml')
   componer(mac,grupo(g,((i%3)-1)*.165,0,(Math.floor(i/3)-1)*.165),{clave:i===4?'O001':'X001',variante:0,edad:6,agua:60,semillaVisual:29+i})
  }
 }
 return g
}
const W=704,H=594
const frame=()=>Object.assign(document.createElement('canvas'),{width:W,height:H})
function componerFondo(c,paleta,imagen,foto){
 const b=c.getContext('2d'),grad=b.createRadialGradient(W*.44,H*.30,0,W*.45,H*.36,W*.72)
 grad.addColorStop(0,paleta[0]);grad.addColorStop(1,paleta[1]);b.fillStyle=grad;b.fillRect(0,0,W,H)
 if(!foto){
  const luz=b.createLinearGradient(0,0,0,H)
  luz.addColorStop(0,'#fffdef55');luz.addColorStop(.64,'#fffffa00');luz.addColorStop(1,'#1f533612')
  b.fillStyle=luz;b.fillRect(0,0,W,H)
 }
 b.drawImage(imagen,0,0,W,H)
}
// La mesa, el huerto y los ventanales se fotografían junto con el artículo.
// La caja de encuadre solo mide el artículo, nunca el decorado.
function escenario(escena,g,q,a,tono){
 const limite=limitesVisibles(g),centro=limite.getCenter(new Vector3())
 const largo=Math.max(...limite.getSize(new Vector3()).toArray(),.01)
 const ambiente=grupo(escena,centro.x,limite.min.y-largo*.008,centro.z)
 ambiente.scale.setScalar(largo);ambiente.rotation.y=a
 const patio=/^(obra|techo|kit|mueble)/.test(skuModelo(q))||equipoCompost(q.id)
 const metal=q.categoria==='Cosecha'
 const tabla=metal?0xbac7c2:patio?0xd4bb94:tono[3]
 for(let i=-9;i<10;i++){
  caja(ambiente,tabla,0,-.032,.209*i,5,.063,.205)
  if(!metal)for(let j=0;j<4;j++)caja(ambiente,j%2?0x976742:0xe8c496,Math.sin(i*j)*.98,-.00045,.209*i+.03*j-.045,.22+.18*Math.abs(Math.cos(i-j)),.00022,.002)
 }
 caja(ambiente,tono[2],0,.87,-.9,4,2.2,.035)
 for(let i=-3;i<4;i++)caja(ambiente,0xf6ecd4,i*.56+.24,1,-.858,.036,2.05,.04)
 for(let i=0;i<=3;i++)caja(ambiente,0xf6ecd4,0,.14+i*.62,-.858,4,.036,.044)
 for(const l of [-1,1]){
  const hojas=grupo(ambiente,l*.72,0,-.59)
  cil(hojas,0xae6245,0,.102,0,.132,.204,.091)
  cil(hojas,0xc7754a,0,.203,0,.14,.031)
  cil(hojas,0x654230,0,.22,0,.124,.006)
  for(let i=0;i<17;i++){
   const b=i*2.4,t=.18-.008*i,h=.23+.015*i
   const hoja=bola(hojas,[0x527347,0x698643,0x3f6947][i%3],t*Math.sin(b)*.69,h,t*Math.cos(b)*.69,.041,.158,.025)
   hoja.rotation.set(.26+t*5,b,0,'YXZ')
  }
  hojas.scale.setScalar(l<0?1.27:.86)
 }
 soldar(ambiente)
 return ambiente
}
export function expositor(invalidar){
 let v,ticket=0,actual,modeloActual,az,el,zoom,cargando=false
 let demora,despertar,conFoto=false,fotografiando=false,errorFoto=false,escala=1
 // Ceder el hilo antes de construir geometría. Descartar artículos que
 // sólo cruzaron la pantalla durante la escritura o el desplazamiento.
 function diferir(){
  return new Promise(resolve=>{
   despertar=resolve
   demora=setTimeout(()=>{despertar=null;resolve()},85)
  })
 }
 const motor=document.createElement('canvas'),estudio=frame(),foto=frame()
 function liberar(g){if(g){g.removeFromParent();limpiar(g)}}
 function quitar(){
  clearTimeout(demora);despertar?.();despertar=null
  ticket++;liberar(modeloActual);modeloActual=null;actual='';cargando=false
  conFoto=fotografiando=errorFoto=false
 }
 function dibujar(){
  if(!modeloActual)return
  v.direccion(az,el)
  v.cam.zoom=zoom;v.cam.updateProjectionMatrix()
  v.dibujar()
  componerFondo(estudio,paleta,motor,false)
 }
 let paleta,fallo,tamanio
 // La foto de ambientación puede incluir varias plantas adultas. Se
 // genera una vez y sólo si el jugador abre la pestaña de fotografía.
 async function fotografiar(q,t){
  if(!modeloActual||fotografiando||conFoto||errorFoto)return
  fotografiando=true
  let ejemplo,entorno,montado=false
  try{
   await new Promise(resolve=>requestAnimationFrame(resolve))
   if(t!==ticket)return
   ejemplo=await modelo(q,true)
   if(t!==ticket)return
   const sku=skuModelo(q),a=sku==='mueble.meson'?-1.04:q.clave?.19:-.46
   montado=true
   v.montar(ejemplo,a,equipoCompost(sku)?.46:/^(kit|bandeja|pellet|techo)/.test(sku)?.57:.23,true,1.035)
   entorno=escenario(v.scene,ejemplo,q,a,paleta)
   v.luz(paleta===paletas.oscuro)
   v.render.shadowMap.needsUpdate=true
   v.dibujar()
   componerFondo(foto,paleta,motor,true)
   conFoto=true
  }catch(err){
   if(t===ticket){errorFoto=true;console.warn('Casa&Jardín · foto',q.id,err)}
  }finally{
   liberar(ejemplo);liberar(entorno)
   if(t===ticket){
    if(montado){
     v.luz(false);v.montar(modeloActual,az,el,true,escala)
     v.cam.zoom=zoom;v.cam.updateProjectionMatrix()
     v.render.shadowMap.needsUpdate=true
    }
    fotografiando=false;invalidar()
   }
  }
 }
 async function preparar(q,prueba,verFoto=false,esperar=false){
  const id=q.id+'-'+q.modelo+'-'+(prueba?.id||'')+'-'+firmaPoda(prueba)+'-'+q.variante
  if(id===actual){if(verFoto&&modeloActual&&!conFoto&&!fotografiando&&!errorFoto)return fotografiar(q,ticket);return}
  quitar()
  actual=id;cargando=true;fallo=false;tamanio=null
  const t=ticket
  paleta=paletas[fondo(q)]
  const sku=skuModelo(q),horizontal=/^(kit|bandeja|pellet|techo)/.test(sku)
  const mesa=sku==='mueble.meson'
  az=q.clave?.18:mesa?-1.04:horizontal?.37:.46
  el=q.clave?.10:horizontal?.62:.34
  zoom=q.clave?.88:.94
  let g
  if(esperar){await diferir();if(t!==ticket)return}
  try{
   if(!v){
    v=visor(motor,false);v.ajustar(W,H)
    v.render.shadowMap.autoUpdate=false
   }
   g=await modelo(q,false,prueba)
   if(t!==ticket)return
   if(/^(jardin\.|salud\.|foco\.|feria\.|cosechera\.|compostera|cuadro|adorno)/.test(q.id)){
    tamanio=limitesVisibles(g).getSize(new Vector3()).toArray().map(real).join(' × ')
   }
   escala=mesa?1.06:.99
   v.montar(g,az,el,true,escala)
   v.render.shadowMap.needsUpdate=true
   modeloActual=g;g=null
   dibujar()
  }catch(err){
   console.warn('Casa&Jardín',q.id,err)
   if(t===ticket)fallo=true
  }finally{
   liberar(g)
   if(t===ticket){cargando=false;invalidar()}
  }
 }
 const limitar=(n,a,b)=>Math.max(a,Math.min(b,n))
 return {preparar,quitar,estudio,foto,
  get fotoLista(){return conFoto},get errorFoto(){return errorFoto},get preparando(){return cargando||fotografiando},
  get listo(){return !!modeloActual&&!cargando&&!fallo},get fallo(){return fallo},
  get medida(){return modeloActual?real(v.escala*W*.15):''},get tamanio(){return tamanio},
  girar(x,y=0){if(modeloActual){az+=x;el=limitar(el+y,-1.48,1.48);dibujar()}},
  aumentar(n){if(modeloActual){zoom=limitar(zoom+n,.62,2.8);dibujar()}},
  base(){if(modeloActual){el=el<0?.34:-1.39;dibujar()}}}
}
