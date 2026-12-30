import {ciclosBonsai} from '../album/progreso.js'
import {porId} from './catalogo.js'
import {specimen,available,train,release,prune,maxAngle,pass,note} from './model.js'
import {fecha} from '../agenda/fechas.js'

export function recibirBonsai(s,id,dia){
 const q=porId.get(id)
 if(!q)return
 const b=s.bonsai??={serie:0,stock:{},arboles:[]}
 if(q.joven!==undefined){
  const S=specimen(q.i,q.joven)
  S.start=fecha(dia).mes
  S.care=false
  b.arboles.push({id:++b.serie,sku:id,S,pos:null,version:0,segundos:0})
 }else b.stock[id]=(b.stock[id]||0)+(q.unidades||1)
}
// La escala de cultivo se aplica al mismo delta que el vivero. No se altera el reloj.
export const ciclo=24*120
export function avanzarBonsais(s,segundos,protegida=false){
 for(const f of s.bonsai.arboles){
  if(!f.pos)continue
  f.segundos+=segundos
  while(f.segundos>=ciclo){
   f.segundos-=ciclo
   const S=f.S,agua=S.water
   const r=pass(S,1)
   if(protegida)S.water=Math.max(S.water,agua)
   // Tanto un plantón como un preformado deben prosperar en la tienda.
   if(S.vigor>=60&&S.water>=20)f.ciclosSanos=Math.min(ciclosBonsai,(f.ciclosSanos||0)+1)
   if(r.msg)note(S,r.msg)
   f.version++
  }
 }
}
export function accionBonsai(s,o){
 const b=s.bonsai,f=b?.arboles.find(t=>t.id===o.unidad)
 const error=error=>({error})
 if(!f)return error('Primero recibe este árbol de Q-Express.')
 const {S}=f,{accion:a,i}=o,q=S.cut[i],stock=b.stock
 const tiene=id=>porId.has(id)&&stock[id]>0
 const devuelve=id=>{stock[id]=(stock[id]||0)+1}
 const valido=(n,max)=>Number.isFinite(n)&&Math.abs(n)<=max
 if(a==='colocar'){
  const p=o.posicion
  if(!p||!Array.isArray(p.p)||p.p.length!==3||!p.p.every(n=>valido(n,1000))||!Number.isFinite(p.a)||
     !Number.isInteger(p.nivel)||p.nivel<0||!(p.padre==null||typeof p.padre==='string'))return error('Elige una superficie estable.')
  f.pos={...p,p:[...p.p]}
  return {mensaje:'Árbol colocado. Pulsa E para darle forma.'}
 }
 if(!f.pos)return error('Coloca el bonsái primero.')
 let mensaje
 if(a==='regar'){
  const agua=s.medio?.agua,h=o.herramienta
  if(!['regadera','spray','balde'].includes(h)||!agua?.[h]||!Number.isInteger(o.ml)||o.ml<=0)return error('Llena la regadera en el lavadero.')
  if(S.water>=92)return error('La mezcla aún está húmeda.')
  const previo=S.water,ml=Math.min(o.ml,agua[h],Math.ceil((92-S.water)*3))
  agua[h]-=ml;S.water=Math.min(92,S.water+ml/3)
  if(Math.floor(previo/30)!==Math.floor(S.water/30))f.version++
  return {mensaje:'Humedad · '+Math.round(S.water)+' %'}
 }else if(a==='abonar'){
  if(S.rest||S.food>80||S.water<20)return error('Espera a que el árbol tenga humedad, se recupere y necesite abono.')
  if(!tiene('bonsai.abono-0'))return error('Necesitas abono para bonsái de Casa&Jardín.')
  stock['bonsai.abono-0']--;S.food=Math.min(100,S.food+42);mensaje='Aplicaste una dosis de abono.'
 }else if(a==='trasplantar'){
  const {pot,mix,raices}=o,mac='bonsai.maceta-'+pot,tierra='bonsai.mezcla-'+mix
  if(!Number.isInteger(pot)||!Number.isInteger(mix)||!tiene('bonsai.kit-0')||!tiene(tierra)||pot!==S.pot&&!tiene(mac))
   return error('Necesitas el kit de trasplante, mezcla y una maceta disponible.')
  if(S.vigor<40||S.rest||S.time-S.lastRoot<6)return error('Espera la recuperación del árbol antes de trasplantar.')
  if(S.pot!==pot){stock[mac]--;devuelve('bonsai.maceta-'+S.pot)}
  stock[tierra]--;S.pot=pot;S.mix=mix;S.training=pot===10;S.lastRoot=S.time
  S.vigor-=raices?12:6;S.rest=raices?3:1;S.roots=Math.max(10,S.roots-(raices?38:15))
  S.food=72;S.water=90;S.repots++
  mensaje='Árbol anclado y regado. La maceta anterior queda disponible.'
 }else if(a==='paisaje'){
  const {stone,x,z,moss}=o,piedra='bonsai.piedra-'+stone
  if(!Number.isInteger(stone)||!valido(x,1.08)||!valido(z,.58)||typeof moss!=='boolean'||
     stone!==S.stone&&stone!==0&&!tiene(piedra)||moss&&!S.moss&&!tiene('bonsai.musgo-0'))return error('Revisa las piedras y el musgo disponibles.')
  if(stone!==S.stone){
   if(S.stone)devuelve('bonsai.piedra-'+S.stone)
   if(stone)stock[piedra]--
  }
  if(moss!==S.moss){
   if(moss)stock['bonsai.musgo-0']--
   else devuelve('bonsai.musgo-0')
  }
  Object.assign(S,{stone,x,z,moss});mensaje='Composición guardada.'
 }else{
  if(!available(S).includes(i))return error('Selecciona una rama viva.')
  if(a==='retirar'&&q.wire)mensaje=release(S,i)
  else if(a==='sacrificio'){
   const anterior=q.sac
   for(const rama of S.cut)rama.sac=false
   q.sac=!anterior;mensaje=q.sac?'La rama crecerá libre para engrosar el tronco.':'Fin del crecimiento libre.'
  }else if(S.vigor<28||S.stress>29)return error('Dale tiempo para recuperarse antes de seguir formando.')
  else if(a==='guiar'){
   const {sku,mm,bend,tip,turn}=o,p=porId.get(sku)
   if(!valido(bend,maxAngle(S))||!valido(tip,40)||!valido(turn,70))return error('El ángulo supera la flexibilidad de esta rama.')
   if(!q.wire){
    if(p?.clase!=='alambre'||!tiene(sku)||![1,1.5,2.5,4].includes(mm))return error('Compra alambre en Casa&Jardín · Bonsáis.')
    train(S,i,p.color,p.metal,mm);stock[sku]--
   }
   if(q.bend!==bend||q.turn!==turn||q.tip!==tip)q.wire.moved=true
   Object.assign(q,{bend,tip,turn});mensaje='Rama guiada. Revisa las espiras durante el crecimiento.'
  }else if(['pinch','shorten','remove','fork'].includes(a)){
   if(q.wire)return error('Retira el alambre antes de cortar.')
   if(a==='remove'&&available(S).length<=2)return error('Conserva al menos dos ramas vivas.')
   if(a==='shorten'&&(!Number.isFinite(o.valor)||o.valor<.24||o.valor>.95||q.len*o.valor<.23)||
    a==='pinch'&&(q.pinched||q.len<.28)||a==='fork'&&(!Number.isInteger(o.valor)||o.valor<0||o.valor>11||q.trimmed[o.valor]))return error('Elige un brote o tramo disponible.')
   prune(S,i,a,o.valor);mensaje='Corte realizado. Observa los nuevos brotes en los próximos ciclos.'
  }
 }
 if(!mensaje)return error('Acción no disponible para este ejemplar.')
 note(S,mensaje);f.version++
 return {mensaje}
}
