// Partitura original para Invernadero. Cada fila es un compás de 4/4.
// Bajo, cuatro voces de acompañamiento y pares [corchea, nota MIDI].
// Las frases se tocan en el reloj de audio, independiente de la cámara.
const acordes = {
 D:[38,45,54,61,64], Dfa:[42,50,57,62,64], Re:[38,45,54,59,62],
 Sol:[43,50,54,59,62], Sol6:[43,50,59,62,64], Si:[35,42,50,57,61],
 Mi:[40,47,55,59,62], Mi9:[40,47,55,62,66], Fa:[42,49,57,61,64],
 La:[45,52,55,61,64], Sus:[45,52,55,59,62], Do:[37,45,52,59,64]
}
// «Lunes, 9:03» · piano eléctrico y lápiz, 82 pulsos por minuto.
const lunes = [
 ['D',2,69,3,73,4,76,7,74], ['Si',0,73,3,69,6,66],
 ['Sol',0,71,3,69,4,66,6,64], ['Sus',0,62,4,64],
 ['Dfa',1,69,2,73,4,76,6,78], ['Si',0,76,1,74,3,73,5,69],
 ['Mi9',0,67,2,71,3,74,6,73], ['La',0,69],

 ['Sol',0,74,3,78,4,81,7,78], ['Fa',0,76,4,73,6,69],
 ['Mi',1,67,2,71,5,74,7,76], ['Re',0,74],
 ['Sol6',2,71,3,74,4,76,7,74], ['Dfa',0,69,4,66,7,69],
 ['Mi9',0,71,2,74,4,78,6,76], ['Sus',0,74,4,71],

 ['D',2,69,3,73,4,76,7,74], ['Do',0,73,3,69,6,71],
 ['Si',0,74,4,78,6,76], ['Fa',0,73,3,69],
 ['Sol',1,71,2,74,4,78,7,76], ['Dfa',0,74,2,73,4,69,7,66],
 ['Mi',0,67,3,71,4,74,6,71], ['La',0,69,4,64],

 ['Si',0,66,4,69,7,71], ['Fa',0,73,4,76,7,73],
 ['Sol',0,74,6,71], ['Re',0,69],
 ['Mi9',2,67,3,71,4,74,7,71], ['Sus',0,69,3,71,4,74,6,76],
 ['Re',0,74,4,69], ['D']
]
// «Dos hojas de verdad» · guitarra de nylon y piano, 92 pulsos por minuto.
const hojas = [
 ['Sol6',0,71,2,74,3,76,6,74], ['Dfa',0,69,4,66],
 ['Mi',2,67,3,71,5,69,7,67], ['Sus',0,64],
 ['D',0,66,2,69,3,73,6,69], ['Si',0,66,4,62,7,66],
 ['Sol',0,67,2,71,5,69,7,66], ['La',0,64],

 ['Mi9',2,71,3,74,4,78,7,74], ['Fa',0,73,3,69,6,66],
 ['Sol',0,67,4,71,6,74], ['Re',0,69],
 ['Sol6',2,71,3,76,4,74,7,71], ['Dfa',0,69,3,66,5,64],
 ['Mi',0,62,2,67,4,71,7,69], ['La',0,64],

 ['Sol6'], ['Dfa',4,69,6,66], ['Mi9'], ['Sus',4,64,6,69],
 ['Re',0,71,2,69,4,66,7,64], ['Si',0,62],
 ['Sol',2,67,5,71], ['La',0,69,4,64],

 ['Si',0,66,2,69,3,74,6,71], ['Fa',0,69,4,64],
 ['Sol',2,62,3,66,4,67,7,71], ['Re',0,69],
 ['Mi9',0,67,3,71,4,74,7,76], ['Sus',0,74,3,71,4,69,7,64],
 ['D',0,66,3,64,4,62], ['Re']
]
const frecuencia = nota => 440 * 2 ** ((nota - 69) / 12)
const azar = (min,max) => min + Math.random() * (max - min)
const volumen = n => Math.max(0,Math.min(1,n))

export function crearMusica(){
 let ctx,master,aire,ruido,bus,mezcla,envio,timer
 let modoActual='menu',zonaActual='calle',pista,ave=0,ultimoPaso=0
 const niveles={musica:.66,efectos:.68,ambiente:.55}
 const limites=new Map()
 function canal(destino,n=1){
  const g=ctx.createGain()
  g.gain.value=n
  g.connect(destino)
  return g
 }
 function cambiar(g,n,tiempo=.12){
  const t=ctx.currentTime
  const p=g.gain
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t)
  else{
   const v=p.value
   p.cancelScheduledValues(t)
   p.setValueAtTime(v,t)
  }
  p.linearRampToValueAtTime(n,t+tiempo)
 }
 function ajustar(opciones={}){
  for(const k in niveles)if(Number.isFinite(opciones[k]))niveles[k]=volumen(opciones[k])
  if(!mezcla)return
  for(const k in niveles)cambiar(mezcla[k],niveles[k],.055)
 }
 function zona(nueva,forzar=false){
  if(!forzar&&nueva===zonaActual)return
  if(!['calle','salon','invernadero'].includes(nueva))return
  zonaActual=nueva
  if(!aire)return
  const calle=modoActual==='menu'||zonaActual==='calle'
  const vidrio=zonaActual==='invernadero'
  aire.frequency.setTargetAtTime(calle?6400:vidrio?3400:1450,ctx.currentTime,.36)
  cambiar(bus.ambiente,calle?1:vidrio?.72:.43,.65)
  cambiar(envio,calle?.17:vidrio?.28:.21,.55)
 }
 function posicion(destino,x){
  const p=ctx.createStereoPanner()
  p.pan.value=x
  p.connect(destino)
  return p
 }
 // Todas las fuentes finitas reciben un stop, incluso las que aún no sonaron.
 function tono(destino,t,f,g,d,a=.006,fin=f,resonancia=false){
  const osc=ctx.createOscillator()
  osc.frequency.setValueAtTime(f,t)
  if(f!==fin)osc.frequency.exponentialRampToValueAtTime(fin,t+d)
  const nivel=canal(destino,0)
  nivel.gain.setValueAtTime(0,t)
  nivel.gain.linearRampToValueAtTime(g,t+a)
  if(resonancia)nivel.gain.exponentialRampToValueAtTime(g*.19,t+d*.51)
  nivel.gain.exponentialRampToValueAtTime(.00001,t+d)
  osc.connect(nivel)
  osc.start(t)
  osc.stop(t+d+.01)
 }
 function roce(destino,t,f,g,d,a=.013,q=.7,fin=f){
  const fuente=ctx.createBufferSource(),filtro=ctx.createBiquadFilter()
  fuente.buffer=ruido
  fuente.loop=true
  filtro.type='bandpass'
  filtro.Q.value=q
  filtro.frequency.setValueAtTime(f,t)
  filtro.frequency.exponentialRampToValueAtTime(fin,t+d)
  const nivel=canal(destino,0)
  nivel.gain.setValueAtTime(0,t)
  nivel.gain.linearRampToValueAtTime(g,t+a)
  nivel.gain.exponentialRampToValueAtTime(.00001,t+d)
  fuente.connect(filtro).connect(nivel)
  fuente.start(t,azar(0,ruido.duration))
  fuente.stop(t+d+.01)
 }

 // Dos cuerdas levemente separadas, martillo de fieltro y parciales de
 // distinta duración. En nylon resalta el segundo parcial y el dedo al soltar.
 function tecla(salida,t,nota,v,d,nylon=false){
  const f=frecuencia(nota)
  const a=nylon?.005:.012
  tono(salida,t,f,v*.72,d,a,f,true)
  tono(salida,t+.00019,f*1.0018,v*.29,d*.89,a+.004,f*1.0018,true)
  tono(salida,t,f*2.0006,v*(nylon?.51:.25),d*.57,a)
  tono(salida,t,f*3.002,v*(nylon?.17:.095),d*.39,a)
  tono(salida,t,f*4.006,v*.046,d*.26,a)
  roce(salida,t,nylon?1580:560,v*.32,.093,.004,1.2)
 }
 function compas(p,i,t){
  const {juego,izq,der,centro}=p
  const parte=juego?hojas:lunes
  const [clave,...melodia]=parte[i%parte.length]
  const [bajo,...voces]=acordes[clave]
  const c=30/(juego?92:82)
  const final=i%8===7
  const variacion=Math.floor(i/parte.length)%2
  const lugar=j=>t+(j+(j%2?.066:0))*c+azar(0,.009)
  tecla(centro,t,bajo,.084,6.4*c)
  const patron=juego?[0,2,4,1,5,3,7,2]:[1,0,2,1,3,3,5,2]
  for(let k=0;k<patron.length;k+=2){
   const j=patron[k]
   if(final&&j>=4)continue
   const voz=voces[patron[k+1]]
   tecla(izq,lugar(j),voz,azar(.038,.052),c*(juego?4.9:6.6),juego)
  }
  for(let k=0;k<melodia.length;k+=2){
   const j=melodia[k],nota=melodia[k+1]
   const corcheas=(melodia[k+2]??8)-j
   const acento=(j===0||j===4)?1:.84
   tecla(der,lugar(j),nota,azar(.102,.118)*acento,c*(4+Math.min(5,corcheas)),false)
  }
  // La segunda voz contesta a la melodía durante las respiraciones.
  if((i%8===3||i%8===7||variacion&&i%4===1)&&i%32!==31){
   for(const [j,n] of [[5,2],[6,1],[7,0]])tecla(izq,lugar(j),voces[n]+12,.035,4.2*c,true)
  }
  if(i%8>=1&&!final){
   // Lápiz y escobilla sobre la madera del mesón.
   for(const j of [2,6]){
    const a=lugar(j)
    roce(centro,a,juego?2900:1650,.018,juego?.22:.104)
    tono(centro,a,520,.009,.052,.002,340)
   }
  }
  return 8*c
 }
 function comenzar(){
  const ahora=ctx.currentTime
  if(pista){
   const anterior=pista.salida
   cambiar(anterior,0,1.4)
   setTimeout(()=>anterior.disconnect(),1600)
  }
  const juego=modoActual==='juego'
  const salida=canal(bus.musica,0)
  cambiar(salida,1,pista?1.1:.04)
  pista={juego,salida,izq:posicion(salida,-.28),der:posicion(salida,.22),
   centro:salida,i:0,siguiente:ahora+.053}
 }
 function modo(m){
  if(!['menu','pausa','juego'].includes(m))return
  if(modoActual===m&&pista)return
  modoActual=m
  if(!bus)return
  if(!pista||m!=='pausa'&&(m==='juego')!==pista.juego)comenzar()
  cambiar(bus.musica,m==='pausa'?.33:m==='juego'?.68:1,.55)
  zona(zonaActual,true)
 }
 function reloj(){
  if(!ctx||ctx.state!=='running')return
  const ahora=ctx.currentTime
  // Si se durmió el dispositivo, retomar sin disparar los compases omitidos.
  if(pista.siguiente<ahora-.025)pista.siguiente=ahora+.035
  if(pista.siguiente<ahora+.8)pista.siguiente+=compas(pista,pista.i++,pista.siguiente)
  if(ave<ahora+.6){
   const lado=posicion(bus.ambiente,azar(-.83,.83))
   const f=azar(1730,2580),t=Math.max(ahora+.1,ave)
   tono(lado,t,f,.014,.14,.037,f*1.32)
   tono(lado,t+.186,f*1.28,.012,.21,.03,f*.86)
   if(Math.random()<.55)tono(lado,t+.49,f*1.1,.009,.145,.038,f*1.4)
   ave=t+azar(11,24)
  }
 }
 function preparar(){
  master=ctx.createDynamicsCompressor()
  master.threshold.value=-12
  master.knee.value=8
  master.ratio.value=4
  master.connect(ctx.destination)
  mezcla={musica:canal(master,0),efectos:canal(master,0),ambiente:canal(master,0)}
  aire=ctx.createBiquadFilter()
  aire.type='lowpass'
  aire.connect(mezcla.ambiente)
  bus={musica:canal(mezcla.musica),efectos:mezcla.efectos,ambiente:canal(aire)}
  const sala=ctx.createConvolver()
  const tasa=ctx.sampleRate
  const impulso=ctx.createBuffer(2,Math.round(1.65*tasa),tasa)
  for(let j=0;j<2;j++){
   const x=impulso.getChannelData(j)
   for(let i=Math.round(.023*tasa);i<x.length;i++)x[i]=azar(-1,1)*(1-i/x.length)**3
  }
  sala.buffer=impulso
  envio=canal(mezcla.musica,.18)
  bus.musica.connect(sala).connect(envio)
  ruido=ctx.createBuffer(1,Math.round(4*tasa),tasa)
  const x=ruido.getChannelData(0)
  for(let i=0;i<x.length;i++)x[i]=azar(-1,1)
  for(const [f,v,velocidad] of [[276,.044,.083],[1240,.009,.137]]){
   const hojas=ctx.createBufferSource(),filtro=ctx.createBiquadFilter()
   hojas.buffer=ruido
   hojas.loop=true
   filtro.type='bandpass'
   filtro.frequency.value=f
   filtro.Q.value=.68
   const nivel=canal(bus.ambiente,v)
   const brisa=ctx.createOscillator()
   brisa.frequency.value=velocidad
   brisa.connect(canal(nivel.gain,v*.45))
   brisa.start()
   hojas.connect(filtro).connect(nivel)
   hojas.start(0,azar(0,3))
  }
  ajustar()
  modo(modoActual)
  ave=ctx.currentTime+4.8
  timer=setInterval(reloj,140)
  document.addEventListener('visibilitychange',visibilidad)
 }
 function visibilidad(){
  if(!ctx||ctx.state==='closed')return
  if(document.hidden)ctx.suspend().catch(()=>{})
  else ctx.resume().then(reloj).catch(()=>{})
 }
 function iniciar(){
  if(!ctx){
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
   if(!Audio)return
   try{ctx=new Audio()}catch{return}
   preparar()
  }
  if((ctx.state==='suspended'||ctx.state==='interrupted')&&!document.hidden)ctx.resume().then(reloj).catch(()=>{})
  else reloj()
 }
 function efecto(nombre){
  if(!bus||ctx.state==='closed'||!niveles.efectos)return
  const t=ctx.currentTime+.008
  if((limites.get(nombre)??0)>t)return
  limites.set(nombre,t+(nombre==='pasos'?.22:nombre==='hover'?.075:.052))
  const out=bus.efectos
  switch(nombre){
   case 'hover': tono(out,t,659,.028,.12);roce(out,t,1200,.013,.08);break
   case 'elegir': case 'volver':{
    const notas=nombre==='elegir'?[69,74]:[69,66]
    notas.forEach((n,i)=>tecla(out,t+i*.076,n,.072,.73,true))
    break
   }
   case 'hoja':
    roce(out,t,650,.125,.31,.054,.85,4850)
    roce(out,t+.09,3100,.051,.33,.065,.94,740)
    roce(out,t+.24,510,.093,.085)
    break
   case 'monedas':
    for(const [i,n] of [74,81,86].entries()){
     const a=t+i*.087,f=frecuencia(n)
     tono(out,a,f,.065,.71,.004)
     tono(out,a,f*2.73,.017,.26,.002)
    }
    break
   case 'puerta':
    roce(out,t,435,.12,.17)
    tono(out,t,120,.065,.21,.012,70)
    for(const [i,n] of [86,81].entries()){
     const a=t+.084+i*.14,f=frecuencia(n)
     tono(out,a,f,.044,1.73,.005)
     tono(out,a,f*2.54,.009,.75,.004)
    }
    break
   case 'agua':
    roce(out,t,1780,.058,.88,.19)
    for(let i=0;i<11;i++){
     const f=azar(460,1450)
     tono(out,t+i*.05+azar(0,.05),f,.021,.082,.006,f*1.63)
    }
    break
   case 'error':
    tono(out,t,293,.074,.29,.009,228)
    tono(out,t+.125,224,.042,.24,.009,184)
    break
   case 'pasos':{
    const madera=zonaActual==='salon'
    const pie=posicion(out,(++ultimoPaso%2?1:-1)*.12)
    tono(pie,t,azar(111,149),.058,.168,.008,madera?64:82)
    roce(pie,t,azar(234,354),.118,.171,.008)
    roce(pie,t+.047,madera?680:1420,.047,.163,.012,.9,515)
    break
   }
  }
 }
 function destruir(){
  clearInterval(timer)
  document.removeEventListener('visibilitychange',visibilidad)
  if(ctx)ctx.close().catch(()=>{})
  ctx=bus=mezcla=aire=pista=null
  limites.clear()
 }
 return {iniciar,ajustar,modo,zona,efecto,destruir}
}
