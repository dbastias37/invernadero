import {temas,temaDelMomento,material} from './audio/partituras.js'
import {trabajar,intervalo} from './audio/taller.js'
import {pulsos} from './audio/pulsos.js'
import {canciones} from './audio/canciones.js'
import {crearBanco} from './audio/instrumentos.js'
import {prepararTema,seleccion,siguiente,sugerir,esNocturno} from './audio/disco.js'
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

export function crearMusica(audioAmiga,taller=[]){
 let ctx,master,aire,ruido,bus,mezcla,envio,timer
 let modoActual='menu',zonaActual='calle',pista,ave=0,ultimoPaso=0
 const niveles={musica:.66,efectos:.68,ambiente:.55}
 const limites=new Map(),capas=new Map()
 const instrumentos={tono,roce,azar}
 let puerta=0,dialogo=false,tema='lunes',candidato='',desde=0,lectura=0,lluvia=0
 let actividad=0,inicioLabor=0,ultimoGesto=-1,labor='',ultimoPasoCaja=0,brotaron=false,regreso=false
 let cola,brillo,cata,vecino
 const pistas={lunes,hojas}
 const sonaron=new Set()
 let banda='auto',propuesta=null,tocar
 // Los Ogg contienen un compás de percusión. El primer compás queda
 // acústico si todavía se decodifica o si el dispositivo solo admite PCM.
 function cargar(k){
  if(capas.has(k)||!ctx.decodeAudioData)return
  const actual=ctx
  capas.set(k,null)
  try{
   const datos=Uint8Array.from(atob(pulsos[k]),c=>c.charCodeAt(0))
   const listo=buffer=>{if(actual===ctx)capas.set(k,buffer)}
   actual.decodeAudioData(datos.buffer,listo,()=>{})?.catch(()=>{})
  }catch{/* El acompañamiento de Web Audio sigue disponible. */}
 }
 // El motivo de la llegada comparte la mezcla y los controles de volumen.
 // El disco sigue su curso en silencio y recupera el compás al salir.
 let escenaAmiga='',grabacion,fuenteAmiga,gananciaAmiga
 function encuentro(fase){
  if(!audioAmiga||!ctx.decodeAudioData||escenaAmiga===fase)return
  if(escenaAmiga==='amiga'&&!fase)grabacion=null
  escenaAmiga=fase
  if(fase&&!grabacion){
   grabacion=ctx.decodeAudioData(audioAmiga.slice().buffer).catch(()=>null)
  }
  if(fase==='amiga'){
   const actual=ctx
   grabacion.then(buffer=>{
    if(actual!==ctx||escenaAmiga!=='amiga'||fuenteAmiga)return
    if(!buffer)return
    gananciaAmiga=canal(mezcla.musica,0)
    fuenteAmiga=ctx.createBufferSource()
    fuenteAmiga.buffer=buffer;fuenteAmiga.loop=true
    fuenteAmiga.connect(gananciaAmiga);fuenteAmiga.start()
    mezclaLocal()
   })
  }else if(fuenteAmiga){
   const salida=gananciaAmiga
   cambiar(salida,0,1.24)
   fuenteAmiga.onended=()=>salida.disconnect()
   fuenteAmiga.stop(ctx.currentTime+1.28)
   fuenteAmiga=gananciaAmiga=null
  }
  mezclaLocal()
 }
 // Solo una pista decodificada por vez. Al salir, el bus de campaña recupera su nivel.
 let sesion=0,local=null
 function bonsai(i=-1,alCambiar){
  const turno=++sesion,actual=ctx,previa=local
  local=null
  if(previa){
   const {fuente,ganancia}=previa
   fuente.onended=()=>ganancia.disconnect()
   cambiar(ganancia,0,.24);fuente.stop(ctx.currentTime+.27)
  }
  if(!ctx||!bus||!taller[i]||!ctx.decodeAudioData){
   if(ctx&&bus)mezclaLocal()
   return
  }
  ctx.decodeAudioData(taller[i].datos.slice().buffer).then(buffer=>{
   if(sesion!==turno||ctx!==actual)return
   const fuente=ctx.createBufferSource(),ganancia=canal(mezcla.musica,0)
   fuente.buffer=buffer;fuente.connect(ganancia)
   fuente.onended=()=>{
    ganancia.disconnect()
    if(sesion!==turno||ctx!==actual)return
    local=null;bonsai((i+1)%taller.length,alCambiar)
   }
   fuente.start();local={fuente,ganancia,i};mezclaLocal();alCambiar?.(i)
  }).catch(()=>{if(sesion===turno&&ctx===actual){mezclaLocal();alCambiar?.(-1)}})
 }
 function mezclaLocal(){
  const pausa=modoActual==='pausa',juego=modoActual==='juego'
  const locucion=juego&&dialogo
  const nivel=pausa?.29:juego?(pista?.tema==='vidrio'?.48:.61):.89
  const nivelMusical=nivel*(locucion?.37:1)
  if(local)cambiar(local.ganancia,fuenteAmiga?0:nivelMusical,.42)
  cambiar(bus.musica,fuenteAmiga||local?0:escenaAmiga==='vereda'?.06:nivelMusical,locucion?.14:.68)
  if(gananciaAmiga)cambiar(gananciaAmiga,nivelMusical,.55)
  cambiar(bus.efectos,locucion?.48:.93,locucion?.11:.33)
 }
 let aguaExterior=0
 function escena(hora,e,mundo,apertura=0,agua=0){
  aguaExterior=agua
  if(!ctx||!bus||modoActual!=='juego')return
  const t=ctx.currentTime
  encuentro(mundo?.activo?mundo.llegada?.musica||'':'')
  const puertaNueva=Math.round(volumen(apertura)*5)/5
  if(puerta!==puertaNueva){puerta=puertaNueva;zona(zonaActual,true)}
  if(t<lectura)return
  lectura=t+.135
  const prologo=mundo?.ctx?.datos?.prologo
  const paso=prologo?.paso||0
  if(paso===1&&ultimoPasoCaja===0&&mundo?.prologo?.modal==='caja')efecto('cinta')
  ultimoPasoCaja=paso
  cata??=document.querySelector('.cata-tel')
  vecino??=document.getElementById('vozVecinal')
  const voz=!!((cata&&!cata.hidden)||(vecino&&!vecino.hidden&&!vecino.classList.contains('pensar')))
  if(voz!==dialogo){dialogo=voz;mezclaLocal()}
  const correo=mundo?.prologo?.modal==='pc'&&!prologo?.correo
  if(banda!=='clasica'){
   propuesta=sugerir(hora,zonaActual,e?.abierta,agua,correo)
   return
  }
  regreso=!!e?.mercado?.actual?.recuerdo
  if(!brotaron&&e?.vivero?.plantas)brotaron=Object.values(e.vivero.plantas).some(p=>p.edad>=2)
  const deseado=temaDelMomento(hora,e,zonaActual,correo)
  if(deseado!==candidato){candidato=deseado;desde=t}
  if(deseado!==tema&&(correo||t-desde>.96)){tema=deseado;comenzar();mezclaLocal()}
 }
 function gesto(id,util,dx=0,dy=0){
  if(!ctx||!niveles.efectos||modoActual!=='juego')return
  const k=material(id,util)
  if(!k)return
  const ahora=ctx.currentTime
  if(labor!==id||ahora-ultimoGesto>.28){labor=id;inicioLabor=ahora}
  ultimoGesto=ahora
  // El agua y el sustrato fluyen con la mano quieta. Una pasada de
  // escoba, en cambio, necesita recorrido. Evitar repetir tras terminar.
  if(!dx&&!dy){
   const continuo=k==='llenado'||k==='riego'||k==='granel'
   const unico=k==='semillas'||id.startsWith('trasplantar-')
   if(!continuo&&!unico)return
   if(ahora-inicioLabor>(continuo?2.3:.1))return
  }
  actividad=ahora
  efecto(k)
 }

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
  if('banda' in opciones&&banda!==seleccion(opciones.banda)){
   banda=seleccion(opciones.banda)
   sonaron.clear()
   if(mezcla){
    if(pista?.indice!=null&&(banda==='auto'||pista.indice===banda))sonaron.add(pista.indice)
    else comenzar()
    mezclaLocal()
   }
  }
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
  const claridad=calle?6400:vidrio?2800+260*puerta:1250+2850*puerta
  aire.frequency.setTargetAtTime(claridad,ctx.currentTime,.24)
  brillo.frequency.setTargetAtTime(vidrio?5100:1820,ctx.currentTime,.29)
  cambiar(cola,calle?.016:vidrio?.154:.074,.42)
  cambiar(bus.ambiente,calle?.88:vidrio?.48:.32+puerta*.34,.65)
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
  const {tema:k,izq,der,centro}=p
  const juego=k!=='lunes',noche=k==='patio',obra=k==='vidrio'
  const parte=pistas[k]||temas[k].compases
  const [clave,...melodia]=parte[i%parte.length]
  const [bajo,...voces]=acordes[clave]
  const c=30/temas[k].bpm
  if(noche&&i%4===3)return c*8
  const buffer=capas.get(k)
  if(buffer&&i%8!==7){
   const pulso=ctx.createBufferSource()
   pulso.buffer=buffer
   pulso.connect(canal(centro,noche?.047:.097))
   pulso.start(t);pulso.stop(t+c*8)
  }
  const final=i%8===7
  const variacion=Math.floor(i/parte.length)%2
  const lugar=j=>t+(j+(j%2?.066:0))*c+azar(0,.009)
  tecla(centro,t,bajo,noche?.051:.078,(obra?2.9:6.4)*c)
  if(k==='visita'&&!final)tecla(centro,lugar(4),bajo+12,.042,2*c,true)
  const patron=obra?[1,1,1,2,3,3,6,2]:noche?[1,1,2,3]:juego?[0,2,4,1,5,3,7,2]:[1,0,2,1,3,3,5,2]
  for(let k=0;k<patron.length;k+=2){
   const j=patron[k]
   if(final&&j>=4)continue
   const voz=voces[patron[k+1]]
   tecla(izq,lugar(j),voz,azar(.038,.052),c*(obra?1.48:juego?4.9:6.6),juego&&!noche)
  }
  for(let k=0;k<melodia.length;k+=2){
   const j=melodia[k],nota=melodia[k+1]
   const corcheas=(melodia[k+2]??8)-j
   const acento=(j===0||j===4)?1:.84
   if(noche){
    const f=frecuencia(nota),inicio=lugar(j)
    tono(der,inicio,f,.071,7*c,.016,f,true)
    tono(der,inicio,f*1.005,.031,6.7*c,.016)
    tono(der,inicio,f*3.986,.012,2*c,.004)
   }else tecla(der,lugar(j),nota,azar(.096,.11)*acento,c*(obra?2.4:4+Math.min(5,corcheas)),false)
  }
  // La segunda voz contesta a la melodía durante las respiraciones.
  const respuesta=k==='hojas'&&brotaron||k==='visita'&&regreso
  if(respuesta&&(i%4===3||variacion&&i%4===1)&&i%32!==31){
   for(const [j,n] of [[5,2],[6,1],[7,0]])tecla(izq,lugar(j),voces[n]+12,.035,4.2*c,true)
  }
  if(!noche&&i%8>=1&&!final){
   // Lápiz y escobilla sobre la madera del mesón.
   for(const j of obra?[0,2,4,6]:[2,6]){
    const a=lugar(j)
    roce(centro,a,juego?2900:1650,.018,juego?.22:.104)
    tono(centro,a,520,.009,.052,.002,340)
   }
  }
  return 8*c
 }
 function comenzar(inicio){
  const ahora=ctx.currentTime
  if(pista){
   const anterior=pista.salida
   cambiar(anterior,0,.48)
   setTimeout(()=>anterior.disconnect(),680)
  }
  if(banda!=='clasica'){
   const indice=banda==='auto'?siguiente(sonaron,pista?.indice??-1,propuesta):banda
   const salida=canal(bus.musica,0)
   tocar??=crearBanco(ctx)
   pista=prepararTema(ctx,indice,inicio??ctx.currentTime+.095,salida,tocar)
   cambiar(salida,1,inicio==null ? .29 : .15)
   pista.programar(ctx.currentTime,ctx.currentTime+.68,niveles.musica>0)
   return
  }
  cargar(tema)
  const salida=canal(bus.musica,0)
  cambiar(salida,1,pista?1.1:.04)
  pista={tema,salida,izq:posicion(salida,-.28),der:posicion(salida,.22),
   centro:salida,i:0,siguiente:ahora+.053}
 }
 function modo(m){
  if(!['menu','pausa','juego'].includes(m))return
  if(modoActual===m&&pista)return
  modoActual=m
  if(!bus)return
  if(m==='menu'){
   encuentro('');grabacion=null
   tema='lunes';propuesta=null;dialogo=false;regreso=false;brotaron=false
   candidato='';ultimoPasoCaja=0;puerta=0
  }
  if(!pista||banda==='clasica'&&pista.tema!==tema)comenzar()
  mezclaLocal()
  zona(zonaActual,true)
 }
 function reloj(){
  if(!ctx||ctx.state!=='running')return
  const ahora=ctx.currentTime
  // Si se durmió el dispositivo, retomar sin disparar los compases omitidos.
  if(pista.programar){
   // Al cambiar de franja acaba el compás. Un tema elegido a mano sigue sonando.
   if(banda==='auto'&&modoActual==='juego'&&propuesta!=null&&esNocturno(propuesta)!==esNocturno(pista.indice)){
    pista.cambio??=pista.proximoCompas(ahora)
   }else pista.cambio=null
   const fin=pista.cambio??pista.fin
   if(fin<=ahora+.24)comenzar(Math.max(fin,ahora+.055))
   else pista.programar(ahora,Math.min(fin,ahora+.68),niveles.musica>0)
  }else{
   if(pista.siguiente<ahora-.025)pista.siguiente=ahora+.035
   if(pista.siguiente<ahora+.8)pista.siguiente+=compas(pista,pista.i++,pista.siguiente)
  }
  if(modoActual==='pausa'||!niveles.ambiente)return
  if(modoActual==='juego'&&aguaExterior>.01){
   if(lluvia<ahora+.15){
    const lado=posicion(bus.ambiente,azar(-.8,.8))
    roce(lado,ahora+.09,3200,.032*aguaExterior,2.21,.4,1.1,1800)
    for(let i=0;i<4;i++){
     const f=azar(520,1430)
     tono(lado,ahora+.095+i*.183,f,.01*aguaExterior,.087,.004,f*1.33)
    }
    lluvia=ahora+azar(.81,1.67)
   }
   return
  }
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
  bus={musica:canal(mezcla.musica),efectos:canal(mezcla.efectos),ambiente:canal(aire)}
  // Reflexión lateral filtrada de los efectos.
  const rebote=ctx.createDelay(.15)
  rebote.delayTime.value=.061
  brillo=ctx.createBiquadFilter()
  brillo.type='lowpass'
  cola=canal(mezcla.efectos,.02)
  bus.efectos.connect(rebote).connect(brillo).connect(cola)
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
  if(!bus||ctx.state==='closed'||document.hidden||!niveles.efectos)return
  const t=ctx.currentTime+.008
  if((limites.get(nombre)??0)>t)return
  // Los módulos anteriores usaban el roce de una hoja como confirmación.
  // Cuando ya suena el material, conservar solo el sonido específico.
  if(labor&&t-actividad<.35&&['hoja','pasos','agua','elegir'].includes(nombre))return
  const espera=intervalo[nombre]??({pasos:.18,hover:.075,monedas:.52,puerta:.6,agua:.59,error:.28,hoja:.19}[nombre]??.085)
  limites.set(nombre,t+espera)
  const out=bus.efectos
  if(intervalo[nombre]){
   trabajar(nombre,out,t,instrumentos)
   if(nombre==='llenado'&&(limites.get('balde')||0)<t)efecto('balde')
   return
  }
  switch(nombre){
   case 'patita':
    roce(out,t,1320,.049,.063,.006)
    tono(out,t,348,.065,.11,.003,238);break
   case 'amiga':{
    // Llamada breve con una subida nasal y una salida de aire.
    const f=azar(469,513)
    for(const [n,g] of [[1,.047],[2,.022],[3,.008],[4,.003]]){
     const voz=ctx.createOscillator(),env=ctx.createGain()
     voz.frequency.setValueAtTime(f*n*.79,t)
     voz.frequency.exponentialRampToValueAtTime(f*n*1.17,t+.135)
     voz.frequency.exponentialRampToValueAtTime(f*n*.97,t+.29)
     voz.frequency.exponentialRampToValueAtTime(f*n*.62,t+.52)
     env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(g,t+.076)
     env.gain.linearRampToValueAtTime(g*.73,t+.28);env.gain.exponentialRampToValueAtTime(.0001,t+.53)
     voz.connect(env).connect(out);voz.start(t);voz.stop(t+.54)
    }
    roce(out,t+.09,1760,.011,.38,.06);break
   }
   case 'finLuz': [760,760,960].forEach((hz,i)=>tono(out,t+i*.14,hz,.033,.11));break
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
    const madera=zonaActual==='salon',baldosa=zonaActual==='invernadero' 
    const pie=posicion(out,(++ultimoPaso%2?1:-1)*.12)
    tono(pie,t,azar(111,149),.048,.168,.008,madera?64:82)
    if(baldosa)tono(pie,t+.033,258,.016,.108,.004,203)
    if(zonaActual==='calle')roce(pie,t+.048,2510,.038,.12,.015,.92,1600)
    roce(pie,t,azar(234,354),.118,.171,.008)
    roce(pie,t+.047,madera?680:1420,.047,.163,.012,.9,515)
    break
   }
  }
 }
 function destruir(){
  sesion++;local=null
  clearInterval(timer)
  if(ctx)document.removeEventListener('visibilitychange',visibilidad)
  if(ctx)ctx.close().catch(()=>{})
  capas.clear();labor='';lectura=actividad=lluvia=0
  sonaron.clear();propuesta=null
  escenaAmiga='';grabacion=fuenteAmiga=gananciaAmiga=null
  ctx=bus=mezcla=aire=pista=tocar=null
  limites.clear()
 }
 efecto.gesto=gesto
 return {iniciar,ajustar,modo,zona,escena,efecto,destruir,bonsai,get pista(){return fuenteAmiga?'Mi primera clienta':local?taller[local.i].nombre:banda==='clasica'?temas[tema].nombre:canciones[pista?.indice??0].nombre},
  get indice(){return pista?.indice??0}}
}
