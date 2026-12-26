import {canciones} from './canciones.js'
import {interpretar,ppq} from './arreglos.js'

// La escena propone la siguiente canción sin cortar la frase en cada puerta.
export function sugerir(hora,zona,abierta,agua,correo){
 if(correo)return 0
 if(agua>.06)return 1
 if(hora>=21||hora<7)return 8
 if(hora>=19)return abierta?7:9
 if(zona==='calle')return abierta?5:3
 if(zona==='invernadero')return hora<14?4:6
 return abierta?2:0
}
export function siguiente(sonaron,actual,sugerida){
 const n=canciones.length
 if(sonaron.size>=n)sonaron.clear()
 let indice=sugerida
 if(indice==null||indice===actual||sonaron.has(indice)){
  indice=(actual+1)%n
  while(sonaron.has(indice))indice=(indice+1)%n
 }
 sonaron.add(indice)
 return indice
}
export function seleccion(id){
 return id==='clasica'||Number.isInteger(id)&&id>=0&&id<canciones.length?id:'auto'
}

// Cada avance se limita al intervalo indicado. Un salto del reloj descarta
// las notas perdidas, por ejemplo al despertar una pestaña en el celular.
export function prepararTema(ctx,indice,inicio,salida,tocar){
 const {c,pistas,segundos}=interpretar(indice),paso=60/(ppq*c.bpm)
 const canales=pistas.map(({pan})=>{
  const canal=ctx.createStereoPanner()
  canal.pan.value=pan
  canal.connect(salida)
  return canal
 })
 // Leve desafinación en estéreo y una réplica con el tempo del tema.
 // Sin osciladores persistentes ni realimentación al saltar de canción.
 const envio=ctx.createBiquadFilter()
 envio.type='highpass';envio.frequency.value=235
 for(const j of [0,1,2,3,5,6])canales[j].connect(envio)
 const filtro=ctx.createBiquadFilter()
 filtro.type='lowpass';filtro.frequency.value=3600
 envio.connect(filtro)
 const abrir=(entrada,lado,vol)=>{
  const gana=ctx.createGain(),pan=ctx.createStereoPanner()
  gana.gain.value=vol;pan.pan.value=lado
  entrada.connect(gana).connect(pan).connect(salida)
 }
 for(const lado of [-1,1]){
  const delay=ctx.createDelay(.05),curva=new Float32Array(2401)
  for(let i=0;i<curva.length;i++)curva[i]=.021+.005*lado+.0024*Math.sin(i*(.19+.036*lado))
  delay.delayTime.setValueCurveAtTime(curva,Math.max(0,inicio),segundos)
  filtro.connect(delay)
  abrir(delay,lado,.155)
 }
 const eco=ctx.createDelay(1),otra=ctx.createDelay(1)
 eco.delayTime.value=45/c.bpm
 otra.delayTime.value=30/c.bpm
 filtro.connect(eco).connect(otra)
 abrir(eco,-.58,.105)
 abrir(otra,.58,.066)
 const cursores=pistas.map(()=>0)
 function programar(ahora,hasta,audible=true){
  for(const [j,p] of pistas.entries()){
   let pos=cursores[j]
   while(pos<p.notas.length){
    const [tick,n,d,v]=p.notas[pos],t=inicio+tick*paso
    if(t>=hasta)break
    if(audible&&t>=ahora-.035)tocar(canales[j],p,Math.max(t,ahora+.002),n,d*paso,v)
    pos++
   }
   cursores[j]=pos
  }
 }
 return {indice,salida,inicio,fin:inicio+segundos,programar}
}
