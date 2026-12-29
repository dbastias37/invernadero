import {canciones} from './canciones.js'
import {interpretar,ppq} from './arreglos.js'

// Cubrir un compás completo incluso a 52 bpm cuando el dibujo 3D tarda.
// Cada pista tiene su propia salida para poder silenciar las notas ya en cola.
export const anticipacion=4.8
export const primerNocturno=canciones.findIndex(c=>c.nocturno)
export const esNocturno=i=>!!canciones[i]?.nocturno

// El reloj sólo cambia de repertorio al anochecer y al amanecer.
// La lluvia y la zona eligen la próxima pieza sin interrumpir la actual.
export function sugerir(hora,zona,abierta,agua,correo){
 if(hora>=21||hora<7){
  if(agua>.06||hora>=0&&hora<3)return primerNocturno+1
  return hora<7?primerNocturno+2:primerNocturno
 }
 if(correo)return 0
 if(hora>=20)return 10
 if(agua>.06)return 1
 if(hora>=19)return abierta?7:8
 if(zona==='calle')return abierta?5:3
 if(zona==='invernadero')return hora<14?4:6
 return abierta?2:0
}
const grupos=[false,true].map(noche=>canciones.map((_,i)=>i).filter(i=>esNocturno(i)===noche))
export function siguiente(sonaron,actual,sugerida){
 const grupo=grupos[Number(esNocturno(sugerida))]
 if(grupo.every(i=>sonaron.has(i)))for(const i of grupo)sonaron.delete(i)
 let indice=sugerida
 if(!grupo.includes(indice)||indice===actual||sonaron.has(indice)){
  let j=grupo.indexOf(actual)
  do{j=(j+1)%grupo.length}while(sonaron.has(grupo[j]))
  indice=grupo[j]
 }
 sonaron.add(indice)
 return indice
}
export function seleccion(id){
 return id==='clasica'||Number.isInteger(id)&&id>=0&&id<canciones.length?id:'auto'
}

// Cada avance se limita al intervalo indicado. Un salto del reloj descarta
// las notas perdidas, por ejemplo al despertar una pestaña en el celular.
export function prepararTema(ctx,id,inicio,salida,tocar){
 const {c,pistas,compases,segundos}=interpretar(id),paso=60/(ppq*c.bpm)
 const canales=pistas.map(({pan})=>{
  const canal=ctx.createStereoPanner()
  canal.pan.value=pan
  canal.connect(salida)
  return canal
 })
 // Un coro corto solo en el fondo. La voz queda al centro, sin réplicas a tempo.
 const [,fondo]=canales
 for(const lado of [-1,1]){
  const delay=ctx.createDelay(.05),curva=new Float32Array(Math.ceil(segundos*10)+1)
  for(let i=0;i<curva.length;i++)curva[i]=.021+.005*lado+.0019*Math.sin(i*(.14+.032*lado))
  delay.delayTime.setValueCurveAtTime(curva,Math.max(0,inicio),segundos)
  const gana=ctx.createGain(),pan=ctx.createStereoPanner()
  gana.gain.value=.17;pan.pan.value=lado
  fondo.connect(delay).connect(gana).connect(pan).connect(salida)
 }
 const cursores=pistas.map(()=>0)
 function programar(ahora,hasta,audible=true){
  if(!audible)return
  for(const [j,p] of pistas.entries()){
   let pos=cursores[j]
   while(pos<p.notas.length){
    const [tick,n,d,v]=p.notas[pos],t=inicio+tick*paso
    if(t>=hasta)break
    // Al recuperar el sonido, sostener solo lo que queda del acorde
    // actual. Nunca disparar en bloque las notas perdidas de la melodía.
    const entrada=Math.max(t,ahora+.002),restante=t+d*paso-entrada
    if(t>=ahora-.035||p!==pistas[0]&&restante>.4){
     tocar(canales[j],p,entrada,n,restante,v)
    }
    pos++
   }
   cursores[j]=pos
  }
 }
 function proximoCompas(ahora){
  const proximo=compases.find(b=>inicio+b.tick*paso>ahora+.35)
  return proximo?inicio+proximo.tick*paso:inicio+segundos
 }
 const clasica=typeof id==='string'
 return {indice:clasica?null:id,tema:clasica?id:null,salida,inicio,fin:inicio+segundos,programar,proximoCompas}
}
