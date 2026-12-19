import {precision} from '../agarres.js'
import * as T from 'three'
import {mano20} from '../qx/manos.js'
import {caja20,juguete20,libre20} from '../qx/poses20.js'
import {v,curva,clamp,sin,cos,PI,tau,limpiar} from './malla.js'
import {grupo,bola,caja,verde,tierra} from './taller.js'
import {porSku} from './manifiesto.js'
import {fichas} from './fichas.js'
import {crearEstudio} from './index.js'

export const clips=[
 ['caja','Abrir caja','cata.caja','solapa','pliegue','abrir_paquete'],
 ['cinta','Cortar cinta','cata.cortador','cuchilla','cartón','abrir_paquete'],
 ['sobre','Abrir sobre','semilla.lactuca_sativa_hoja.temporada','costura','sobre','abrir_paquete'],
 ['saco','Abrir saco','sustrato.almacigo.10000ml','costura','fuelle','abrir_paquete'],
 ['pellizcar','Pellizcar semilla','grano.lactuca_sativa_hoja','pinza','palma izquierda','sembrar'],
 ['distribuir','Distribuir sustrato','herramienta.pala','mango','bandeja','mover'],
 ['alisar','Alisar','medio.base','palma','borde','mover'],
 ['regar','Regar','regadera.4000ml','mango','asa','regar'],
 ['pulverizar','Pulverizar','aspersor.agua.1000ml','gatillo','celda','regar'],
 ['palanca','Hacer palanca','herramienta.pala','mango','cepellón','trasplantar'],
 ['abrazar','Sostener cepellón','cepellon.50ml','laterales','base','mover'],
 ['enmacetar','Enmacetar','cepellon.50ml','laterales','maceta','trasplantar'],
 ['cosechar','Cosechar','tuberculo.siembra','pinza','tierra','cosechar'],
 ['girar','Girar hoja','planta.lactuca_sativa_hoja','limbo','pecíolo',null],
 ['aislar','Aislar','macetero.greda.1000ml','laterales','base','mover'],
 ['tratar','Aplicar tratamiento','aspersor.tratamiento','gatillo','hoja','tratar'],
 ['entregar','Entregar','macetero.basalto.1000ml','laterales','plato','vender']
].map(([id,nombre,sku,agarre,apoyo,tipo])=>({id,nombre,sku,agarre,apoyo,tipo,dominante:'derecha',contacto:.4,segundos:3.2,
 salida:['regar','pulverizar','tratar','distribuir'].includes(id)?'flujo':'apoyo',
 cancelacion:'Retirar sin enviar antes del contacto. Respetar la última confirmación después.',recuperacion:'Soltar y retirar la muñeca'}))

// La entrada aporta el comando ya reservado por A. La pose nunca construye una
// compra ni anticipa el éxito. El mismo contacto no se reenvía al retroceder.
export function secuencia(clip,entrada,comando){
 let fase=0,espera=null,recibo=null,cancelado=false,pausa=false,retirada=0
 function avanzar(dt){
  if(pausa||espera)return
  if(cancelado){retirada=clamp(retirada+dt*3);return}
  const siguiente=clamp(fase+dt/clip.segundos)
  if(clip.tipo&&!recibo&&siguiente>=clip.contacto){
   fase=clip.contacto
   espera=Promise.resolve().then(()=>entrada.confirmar(comando)).then(res=>{
    recibo=res
    if(!res?.ok)cancelado=true
   }).catch(()=>{cancelado=true;recibo={ok:false,codigo:'SIN_RESPUESTA'}}).finally(()=>{espera=null})
  }else fase=siguiente
 }
 return {avanzar,pausar:b=>{pausa=b},cancelar(){cancelado=true},
  get estado(){return {fase,esperando:!!espera,recibo,cancelado,retirada,pausa,flujo:!cancelado&&!pausa&&!!recibo?.ok&&fase>=clip.contacto&&fase<.8&&clip.salida==='flujo'}},
  cerrar:()=>espera}
}
export function dedos(clip,tamano=1,apertura=0,radio=.044){
 let p
 if(clip.agarre==='laterales'||clip.id==='caja')p=caja20()
 else if(['gatillo','mango','cuchilla'].includes(clip.agarre)){
  p=juguete20(1,{},false,{radius:1.63/tamano,depth:1.63/tamano})
 }else{
  p=precision(apertura)
  const margen=(clip.id==='cosechar'?3.2:radio)/tamano
  for(let [i,s] of [[0,1],[4,-1]]){
   const d=p.digits[i]
   // Compensación del redondeo del guante sobre las dos yemas.
   const m=Math.min(margen,.6)
   d[3]=[s*((i?1.2614+.004*m:1.072-.033*m)+margen+1.86*apertura),
    i?-.3156+.018*m:-.364-.048*m,i?.1224+.002*m:.2802+.059*m]
   d[2]=[s*(2.48+margen+1.51*apertura),i?-.8:1.1,2.28]
  }
 }
 return p
}
export async function montarClip(clip,tamano=1,seleccion={}){
 const g=new T.Group(),arte=crearEstudio(),id=clip.id
 const especie=seleccion.especie??fichas[0].id
 const sku=id==='sobre'?'semilla.'+especie+'.temporada':id==='pellizcar'?'grano.'+especie:id==='girar'?'planta.'+especie:clip.sku
 const o=porSku.get(sku),[w,h,d]=o.medidas
 const mano=[true,false].map(mirror=>{
  const a=mano20({mirror,detalle:1});a.cuff.corto(true);a.root.scale.setScalar(tamano);g.add(a.root)
  a.root.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.castShadow=true}})
  return a
 })
 const activos=[]
 async function agregar(s,tema={},padre=g){
  const origen=s.startsWith('planta.')?{id:seleccion.id,sintomas:seleccion.sintomas}:{}
  let obj=await arte.instanciar({...origen,sku:s,contexto:'estudio',pose:3,semillaVisual:seleccion.semillaVisual??74129,...tema})
  activos.push(obj);padre.add(obj.raiz);return obj
 }
 let plantaSku='planta.'+especie
 const portador=grupo(g),pieza=await agregar(sku,{lleno:true,pose:3.33},portador)
 if(id==='caja'){
  const a=await agregar('regadera.4000ml',{},portador)
  a.raiz.position.set(-.039,.012,-.047)
  for(let e of fichas.slice(0,6)){
   const p=await agregar('semilla.'+e.id+'.temporada',{},portador)
   p.raiz.position.set((e.i-2.5)*.1,.19,.157)
   p.raiz.rotation.x=.14
  }
  const b=await agregar('herramienta.pala',{},portador);b.raiz.position.set(-.066,.049,.131)
  for(let [i,s] of ['libro.guia','libro.especies','cata.nota'].entries()){
   const p=await agregar(s,{},portador)
   p.raiz.position.set(.29-i*.033,.027,.051)
   p.raiz.rotation.y=PI/2
  }
 }
 const semillero=['abrazar','enmacetar'].includes(id),doble=clip.agarre==='laterales'
 if(semillero||['entregar','aislar'].includes(id)){
  const a=await agregar(plantaSku,{pose:semillero?3:4.5},portador)
  a.raiz.position.y=h-.004
 }
 let destino,cep
 if(id==='enmacetar'){
  destino=await agregar('macetero.greda.1000ml')
  tierra(destino.raiz,.048,.072,{})
 }
 if(id==='cinta')destino=await agregar('cata.caja')
 if(['regar','distribuir','pulverizar','tratar','palanca','pellizcar','cosechar'].includes(id)){
  destino=await agregar(id==='pellizcar'?'bandeja.inserto':'bandeja.apoyo',{lleno:true})
  destino.raiz.position.set(id==='pellizcar'?0:.197,0,0)
  if(id!=='pellizcar'){
   caja(destino.raiz,0x674331,0,.036,0,.39,.038,.251)
   if(id==='palanca'){
    cep=await agregar('cepellon.50ml')
    let p=await agregar(plantaSku,{},cep.raiz);p.raiz.position.y=.045
   }
   if(['tratar','regar','pulverizar'].includes(id)){
    let p=await agregar(plantaSku,{pose:3.4},destino.raiz);p.raiz.position.set(.07,.056,0)
   }
  }
 }
 // La altura de cada semilla se obtiene sobre la palma deformada del guante.
 let inicioPinza
 if(id==='pellizcar'){
  const apoyo=mano[0]
  apoyo.update(libre20(.27));apoyo.root.rotation.x=PI/2
  apoyo.root.position.set(-.146,.118,-.057*tamano)
  apoyo.root.updateMatrixWorld(true)
  const piel=apoyo.root.getObjectByName('Guante continuo')
  for(let j=0;j<6;j++){
   const a=j*2.4,r=j?.012+.003*(j%3):0
   const desde=v(-.146+r*cos(a),.23,r*sin(a))
   const hit=new T.Raycaster(desde,v(0,-1,0)).intersectObject(piel)[0]
   if(!hit)throw Error('Falta apoyo para la semilla '+j)
   if(!j)inicioPinza=hit.point
   else{
    const grano=await agregar(sku,{lod:1})
    grano.raiz.position.copy(hit.point)
    grano.raiz.rotation.y=a
   }
  }
 }
 const gotas=clip.salida==='flujo'?Array.from({length:28},()=>bola(g,id==='distribuir'?0x85583b:0x72bed6,0,0,0,.0027,.005,.0027)):[]
 const tira=id==='sobre'?new T.Mesh(new T.PlaneGeometry(.08,.005),new T.MeshStandardMaterial({color:0xffcc38,side:T.DoubleSide})):null
 if(tira)portador.add(tira)
 const objetivo=grupo(portador,...o.anclajes.derecha)
 let previa=-1
 async function mostrar(t,flujo=true,retirada=0){
  let u=curva(t,.4,.8),cierre=curva(t,.08,.4)*(1-curva(t,.81,1))*(1-retirada)
  portador.rotation.set(0,0,0);portador.position.set(0,0,0)
  let pinza=v(...o.anclajes.derecha),izq=v(...o.anclajes.izquierda)
  switch(id){
  case 'caja':case 'saco':case 'sobre':
   if(previa!==u)await pieza.actualizar({abertura:u})
   pinza.set(w*.32,h+u*.036,.004)
   if(id==='caja'){
    let ang=2.23*curva(u,.11,.65)
    pinza.set(.22,h+.009+sin(ang)*.164,.2-cos(ang)*.164)
   }
   izq.set(-w*.5,h*.74,d*.44)
   if(id==='sobre'){const a=.83*curva(u,0,.68),longitud=.08*u,x=.04-longitud
    const levantar=.029*curva(t,.8,.97),retiro=.094*curva(t,.8,1)
    tira.visible=u>.005;tira.scale.x=u;tira.rotation.z=a
    tira.position.set(retiro+x+.5*longitud*cos(a),.1075+.5*longitud*sin(a)+levantar,0)
    let l=Math.max(0,longitud-.004)
    pinza.set(retiro+Math.min(.036,x+l*cos(a)),.1075+l*sin(a)+levantar,.0001)
    izq.set(-.037,.058,0)}
   break
  case 'cinta':
   portador.position.set(-.327+u*.51,.381,0)
   pinza.set(-.009,.016,0)
   izq.set(-.28,.27,.191)
   if(u===1&&previa!==1)await destino.actualizar({cortada:true})
   break
  case 'pellizcar':{
   // El grano se libera por encima del borde. La pinza nunca entra en la celda.
   const suelta=curva(t,.8,.91)*(1-retirada)
   portador.position.copy(inicioPinza).lerp(v(0,.127,0),u)
   portador.position.y+=.081*sin(PI*u)-.042*suelta
   pinza.set(0,.042*suelta,0)
   break
  }
  case 'regar':portador.position.set(-.139,.16,.012);portador.rotation.z=-.74*sin(PI*u);break
  case 'pulverizar':case 'tratar':portador.position.set(-.072,.05,0);portador.rotation.z=-.39-.08*sin(u*tau*2);pinza.set(.026,.184,0);break
  case 'distribuir':portador.position.set(.036+u*.161,.154,.009);portador.rotation.z=-.45*sin(PI*u);break
  case 'alisar':pinza.set(-.052+.104*u,.051,0);break
  case 'palanca':
   portador.position.set(.046,.035+.039*u,0);portador.rotation.z=.31*u
   cep.raiz.position.set(.187,.052+.078*u,0);break
  case 'abrazar':portador.position.y=.093*u;break
  case 'enmacetar':portador.position.y=.211-.128*u;break
  case 'cosechar':portador.position.set(.2,.041+.133*u,0);pinza.set(0,.035,0);break
  case 'girar':
   if(previa!==u)await pieza.actualizar({girar:'h0',giroHoja:u*PI})
   pinza.fromArray(pieza.raiz.userData.organos.h0?.foco??[0,0,0]);break
  case 'aislar':portador.position.set(.31*u,.078*sin(PI*u),0);break
  case 'entregar':portador.position.set(0,.09*sin(PI*u),-.34*u);break
  }
  previa=u;objetivo.position.copy(pinza)
  portador.updateMatrixWorld(true)
  for(let i=0;i<2;i++){
   let a=mano[i],sign=i?1:-1
   if(id==='pellizcar'&&!i)continue
   a.root.visible=i===1||doble||['caja','cinta','sobre','saco','palanca','regar'].includes(id)
   if(!a.root.visible)continue
   if(semillero){
    // Un pulgar opuesto al índice y la otra mano por debajo del pan.
    if(i){
     a.update(juguete20(1,{},false,{radius:2.31/tamano,depth:2.31/tamano}))
     a.root.position.copy(portador.position).add(v((1-cierre)*.141,.022,-(1-cierre)*.075))
    }else{
     a.update(dedos(clip,tamano,1-cierre))
     a.root.position.copy(portador.position).add(v(-.078*tamano-(1-cierre)*.113,-.042,-.045))
    }
    continue
   }
   let q=i?pinza.clone():izq.clone()
   if(doble){
    q.set(sign*(w*.411+.04*tamano),h*.51,d*.29-.065*tamano)
   }else if(!i&&id==='regar')q.set(-.194,.117,0)
   else if(!i&&id==='palanca')q.copy(cep.raiz.position).sub(portador.position).add(v(-.024,.027,0))
   if(i||id!=='cinta')q.applyMatrix4(portador.matrixWorld)
   if(id==='caja'&&i)q.add(v(.04*tamano,0,-.065*tamano))
   const abierto=id==='sobre'?(i?1-curva(t,.08,.4):0):1-cierre
   q.addScaledVector(v(sign*.114,.057,.107),abierto)
   a.root.position.copy(q)
   a.root.quaternion.copy(portador.quaternion)
   if(id==='sobre')a.root.rotateY(sign*PI/2)
   if(id==='pellizcar')a.root.rotateX(-1.13)
   a.update(dedos(clip,tamano,abierto,id==='sobre'?.006:fichas.find(e=>e.id===especie)?.mm[0]/20))
  }
  const salida=(id==='regar'?v(.272,.252,0):id==='distribuir'?v(.166,.02,0):v(.079,.222,0)).applyMatrix4(portador.matrixWorld)
  gotas.forEach((p,j)=>{
   p.visible=flujo&&t>=.4&&t<.8
   let x=(j/28+u*4)%1
   p.position.copy(salida).lerp(v(.234+sin(j*33)*.071,.055,cos(j*77)*.052),x)
   p.position.y+=x*(1-x)*.096
  })
 }
 await mostrar(0)
 return {raiz:g,mostrar,objetivo,mano,destruir(){for(let a of activos)a.destruir();limpiar(g);g.removeFromParent()}}
}

export function anguloClip(clip){
 return [({sobre:0,abrazar:.07,enmacetar:.07,pellizcar:3.37,aislar:0,entregar:0,girar:3.51,cosechar:3.4,alisar:3.2,pulverizar:3.17,tratar:3.17,cinta:-.54,caja:-.54})[clip.id]??.29,['caja','cinta'].includes(clip.id)?.85:.43]
}
